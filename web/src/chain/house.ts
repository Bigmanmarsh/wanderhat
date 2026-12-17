import { IS_MAINNET, RPC } from './config'

/** Our house server (api/house): the Taproom house gnome and starter GNOT. */
export async function houseApi(body: object) {
  const r = await fetch('/api/house', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'The house server is not available right now.')
  return j
}

/** The house gnome's address, or null when it can't play right now (not set up, or low on GNOT). */
export async function houseInfo(): Promise<string | null> {
  if (IS_MAINNET) return null // the house gnome only plays on testnet
  const r = await fetch('/api/house').catch(() => null)
  if (!r?.ok) return null
  const j = await r.json().catch(() => null)
  return j?.house && j.balance >= 4_000_000 ? j.house : null
}

/** Account as the chain sees it: null = never seen (brand new). */
export async function account(addr: string): Promise<{ coins: number; used: boolean } | null> {
  const r = await fetch(`${RPC}/abci_query?path=${encodeURIComponent(`"auth/accounts/${addr}"`)}`).then((x) => x.json())
  const data = r?.result?.response?.ResponseBase?.Data
  if (!data) return null
  const base = JSON.parse(atob(data))?.BaseAccount
  if (!base) return null
  return { coins: Number(String(base.coins ?? '').match(/(\d+)ugnot/)?.[1] ?? 0), used: !!base.public_key || Number(base.sequence) > 0 }
}

/** A brand-new wallet gets starter GNOT from the house, so it can skip the faucet. Returns true if sent. */
export async function starterGnot(addr: string): Promise<boolean> {
  if (IS_MAINNET) return false // free GNOT is testnet only
  const a = await account(addr).catch(() => undefined)
  if (a === undefined || (a && (a.used || a.coins > 0))) return false
  await houseApi({ action: 'drip', player: addr })
  for (let i = 0; i < 10; i++) {
    const now = await account(addr).catch(() => null)
    if (now && now.coins > 0) return true
    await new Promise((ok) => setTimeout(ok, 1500))
  }
  return true
}
