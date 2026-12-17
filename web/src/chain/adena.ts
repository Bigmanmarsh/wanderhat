import { CHAIN_ID, IS_MAINNET, NET_NAME, RPC } from './config'
import { noteError } from '../lastError'

type AdenaRes = { status: 'success' | 'failure'; type: string; message: string; data: any }
type Adena = Record<string, (...a: any[]) => Promise<AdenaRes>> & { On?: (ev: string, cb: (x: any) => void) => void }

export const adena = (): Adena | undefined => (window as any).adena

export class WalletError extends Error {
  kind: string
  constructor(kind: string, msg: string) { super(msg); this.kind = kind; noteError(`${kind}: ${msg}`) }
}

const friendly: Record<string, string> = {
  CONNECTION_REJECTED: 'You declined the connection in Adena.',
  SIGN_REJECTED: 'You declined the transaction in Adena.',
  TRANSACTION_REJECTED: 'The transaction was declined.',
  WALLET_LOCKED: 'Adena is locked. Open it, unlock it, and try again.',
  UNRESOLVED_TRANSACTION_EXISTS: 'Adena already has a window open. Finish or close it first.',
  SWITCH_NETWORK_REJECTED: `Adena needs to be on ${NET_NAME} (${CHAIN_ID}).`,
  ADD_NETWORK_REJECTED: `Adena needs ${NET_NAME} (${CHAIN_ID}) added.`,
}

const NEW_WALLET = IS_MAINNET
  ? 'Mainnet does not know your wallet yet: it needs a little GNOT first. Send some GNOT to this address, then try again. Or practise free on testnet (switch at the bottom of the page).'
  : 'The testnet does not know your wallet yet. Get free GNOT at faucet.gno.land (pick Onyx), send yourself 0.1 GNOT in Adena once, then try again.'

function fail(r: AdenaRes): never {
  console.warn('[adena]', r)
  if (/InvalidPubKey|UnknownAddress|account.*not.*exist/i.test(JSON.stringify(r))) throw new WalletError('NEW_WALLET', NEW_WALLET)
  throw new WalletError(r.type, friendly[r.type] ?? `Adena said: ${r.message || r.type || 'unknown error'}`)
}

export async function connect(): Promise<string> {
  const a = adena()
  if (!a) throw new WalletError('NO_ADENA', 'Adena wallet is not installed in this browser.')
  const est = await a.AddEstablish('Wanderhat')
  if (est.status !== 'success' && est.type !== 'ALREADY_CONNECTED') fail(est)
  const net = await a.GetNetwork()
  if (net.data?.chainId !== CHAIN_ID) {
    let sw = await a.SwitchNetwork(CHAIN_ID)
    if (sw.type === 'UNADDED_NETWORK') {
      const add = await a.AddNetwork({ chainId: CHAIN_ID, chainName: NET_NAME, rpcUrl: RPC })
      if (add.status !== 'success') fail(add)
      sw = await a.SwitchNetwork(CHAIN_ID)
    }
    if (sw.status !== 'success' && sw.type !== 'REDUNDANT_CHANGE_REQUEST') fail(sw)
  }
  const acc = await a.GetAccount()
  if (acc.status !== 'success') fail(acc)
  return acc.data.address as string
}

/** Pulls the realm's own panic message out of a failed tx log. */
export function panicText(s: string): string {
  const m = s.match(/(?:panic|Exception):?\s*([^\n]+)/i)
  return (m ? m[1] : s).replace(/^"|"$/g, '').slice(0, 200)
}

/**
 * Calls a realm function through Adena. `landed` re-checks the chain, because
 * Adena sometimes reports a rejection for a tx that actually went through.
 */
export async function call(
  caller: string, pkg: string, func: string, args: string[],
  opts: { gas?: number; send?: string; landed?: () => Promise<boolean> } = {},
): Promise<void> {
  return callMany(caller, [{ pkg, func, args, send: opts.send }], opts)
}

export type Step = { pkg: string; func: string; args: string[]; send?: string }

/**
 * Several realm calls in ONE transaction, so the player approves one Adena
 * popup. They run in order and share state: a Visit after a Place sees the
 * new stitch. If any step fails, none of them happen.
 */
export async function callMany(
  caller: string, steps: Step[],
  opts: { gas?: number; landed?: () => Promise<boolean> } = {},
): Promise<void> {
  const a = adena()
  if (!a) throw new WalletError('NO_ADENA', 'Adena wallet is not installed.')
  const gas = opts.gas ?? 60_000_000
  const res = await a.DoContract({
    messages: steps.map((s) => ({ type: '/vm.m_call', value: { caller, send: s.send ?? '', max_deposit: '', pkg_path: s.pkg, func: s.func, args: s.args } })),
    memo: 'wanderhat', gasWanted: gas, gasFee: Math.ceil(gas / (IS_MAINNET ? 1000 : 500)), // mainnet accepts 1 ugnot per 1000 gas (our deploy scripts pay this)
  })
  if (res.status === 'success') {
    // Adena can report success a moment before the node serves the new state: wait for it.
    if (opts.landed) for (let i = 0; i < 6; i++) {
      if (await opts.landed().catch(() => false)) return
      await new Promise((ok) => setTimeout(ok, 1500))
    }
    return
  }
  if (res.type === 'TRANSACTION_FAILED') {
    throw new WalletError(res.type, panicText(JSON.stringify(res.data ?? res.message)))
  }
  if (opts.landed && !['SIGN_REJECTED', 'WALLET_LOCKED', 'UNRESOLVED_TRANSACTION_EXISTS'].includes(res.type)) {
    for (let i = 0; i < 5; i++) {
      await new Promise((ok) => setTimeout(ok, 2500))
      if (await opts.landed().catch(() => false)) return
    }
  }
  fail(res)
}
