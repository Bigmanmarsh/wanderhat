// The house gnome: a bot player that sits in a Taproom round when no other
// player is around, so a lone player can still finish a real round.
//
// Taproom (another team's realm) only counts a round when 2+ players reveal.
// This function signs Join / Reveal / Settle for the house wallet. It is fair:
// the house seals its pick with the same commit-reveal as everyone else, and
// it commits without seeing the player's pick (the player's is a hash).
//
// POST /api/house  { action: "join" | "reveal" | "settle", round: number, player?: string }
// POST /api/house  { action: "drip", player: string }  — starter GNOT for a brand-new wallet
// The house wallet's secret phrase lives only in the HOUSE_MNEMONIC env var.

import { GnoJSONRPCProvider, GnoWallet } from '@gnolang/gno-js-client'
import { TransactionEndpoint } from '@gnolang/tm2-js-client'
import { createHash, createHmac } from 'node:crypto'

const RPC = process.env.HOUSE_RPC || 'https://rpc.onyx.testnets.gno.land:443'
const TAPROOM = 'gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2'
const HEARTH = process.env.HOUSE_HEARTH || 'gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1'
const ENTRY = 1_000_000 // ugnot, Taproom's fixed seat price
const DAY = 86_400
const FEE = { gas_wanted: 40_000_000n, gas_fee: '1000000ugnot' }
const COMMIT = TransactionEndpoint.BROADCAST_TX_COMMIT

type Entry = { addr: string; revealed: boolean }
type Round = { id: number; start: number; commitEnd: number; revealEnd: number; settled: boolean; entries: Entry[] }

class Refuse extends Error {}

let ready: Promise<{ p: GnoJSONRPCProvider; w: GnoWallet; addr: string; key: Buffer }> | null = null
function house() {
  ready ??= (async () => {
    const mn = (process.env.HOUSE_MNEMONIC || '').trim()
    if (!mn) throw new Error('house wallet not configured')
    const p = await GnoJSONRPCProvider.create(RPC)
    const w = await GnoWallet.fromMnemonic(mn)
    w.connect(p)
    // Picks and salts come from a key derived from the secret, so the house
    // can reveal later without storing anything, and nobody can predict them.
    const key = createHash('sha256').update('wanderhat-house-picks:' + mn).digest()
    return { p, w, addr: await w.getAddress(), key }
  })()
  ready.catch(() => { ready = null })
  return ready
}

const goStr = (s: string) => JSON.stringify(s)

/**
 * The chain's clock, not this server's: Taproom's windows are in block time,
 * and the testnet's blocks can run minutes behind real time.
 */
async function chainNow(p: GnoJSONRPCProvider): Promise<number> {
  try {
    const st = await p.getStatus()
    const t = Date.parse(String(st.sync_info.latest_block_time)) / 1000
    if (Number.isFinite(t)) return Math.min(t, Date.now() / 1000)
  } catch { /* fall back below */ }
  return Date.now() / 1000
}
async function qstring(p: GnoJSONRPCProvider, pkg: string, expr: string): Promise<string> {
  const raw = await p.evaluateExpression(pkg, expr)
  const m = raw.match(/^\((".*") string\)\s*$/s)
  if (!m) throw new Error('unexpected reply: ' + raw.slice(0, 80))
  return JSON.parse(m[1])
}
const getRound = async (p: GnoJSONRPCProvider, id: number): Promise<Round> => JSON.parse(await qstring(p, TAPROOM, `RoundJSON(${id})`))

/**
 * The house's sealed pick and salt for a round. With two players the lower
 * pick always wins a 2/3-of-the-average game, so the house plays the perfect
 * move, 0: nobody can farm it, and the best a player can do is tie (pot split).
 */
function sealed(key: Buffer, round: number) {
  const h = createHmac('sha256', key).update('round:' + round).digest()
  return { pick: 0, salt: h.subarray(1, 17).toString('hex') }
}

/** One house game per player per day, so the Taproom stop can't be farmed with the bot. */
async function playedToday(p: GnoJSONRPCProvider, me: string, player: string, skip: number) {
  const n = Number((await p.evaluateExpression(TAPROOM, 'RoundCount()')).match(/\d+/)![0])
  const since = Date.now() / 1000 - DAY
  for (let from = Math.max(0, n - 20); from >= 0; from -= 20) {
    const list: Round[] = JSON.parse(await qstring(p, TAPROOM, `RoundsJSON(${from}, 20)`))
    for (const r of list) {
      if (r.id === skip || r.start < since) continue
      // Only a game the player actually revealed in uses up the day: a round
      // they missed the reveal for is void and earns no stamp.
      const who = r.entries.map((e) => e.addr)
      const theyRevealed = r.entries.some((e) => e.addr === player && e.revealed)
      if (who.includes(me) && theyRevealed) return true
      if (who.includes(me) && who.includes(player) && !r.settled && r.revealEnd > Date.now() / 1000) return true
    }
    if (list.length === 0 || list.every((r) => r.start < since) || from === 0) break
  }
  return false
}

async function send(w: GnoWallet, fn: string, args: string[], coins?: number) {
  const funds = coins ? new Map([['ugnot', coins]]) : undefined
  try {
    await w.callMethod(TAPROOM, fn, args, COMMIT, funds, undefined, FEE)
  } catch (e) {
    // Two requests at once can race on the account sequence: retry once.
    if (!/sequence/i.test(String((e as { log?: string }).log ?? e))) throw e
    await new Promise((ok) => setTimeout(ok, 1500))
    await w.callMethod(TAPROOM, fn, args, COMMIT, funds, undefined, FEE)
  }
}

/** Can the house play this player now? Throws Refuse with the reason. skip = the round being joined. */
async function eligible(player: string, skip = -1) {
  const { p, w, addr } = await house()
  if (!/^g1[0-9a-z]{38}$/.test(player)) throw new Refuse('bad player address')
  const gnome = await qstring(p, HEARTH, `GnomeJSON(${goStr(player)})`)
  if (gnome === 'null') throw new Refuse('Get your gnome first: the house gnome only plays gnome owners.')
  if (await playedToday(p, addr, player, skip)) throw new Refuse('The house gnome already played you today. Come back tomorrow, or start a round for real players.')
  if ((await w.getBalance('ugnot')) < ENTRY + 3_000_000) throw new Refuse('The house gnome is out of GNOT right now.')
}

async function join(id: number, player: string) {
  const { p, w, addr, key } = await house()
  if (!/^g1[0-9a-z]{38}$/.test(player)) throw new Refuse('bad player address')
  const r = await getRound(p, id)
  const now = await chainNow(p)
  if (r.entries.some((e) => e.addr === addr)) return { ok: true, already: true }
  if (r.settled || now > r.commitEnd - 10) throw new Refuse('This round is closing. Start a new one.')
  if (!r.entries.some((e) => e.addr === player)) throw new Refuse('Join the round yourself first.')
  if (r.entries.length > 1) throw new Refuse('Real players are already in this round, no house gnome needed.')
  await eligible(player, id)
  const s = sealed(key, id)
  const commit = (await p.evaluateExpression(TAPROOM, `CommitHash(${id}, address(${goStr(addr)}), ${s.pick}, ${goStr(s.salt)})`)).match(/"([0-9a-f]{64})"/)![1]
  await send(w, 'Join', [String(id), commit], ENTRY)
  return { ok: true, house: addr }
}

async function reveal(id: number) {
  const { p, w, addr, key } = await house()
  const r = await getRound(p, id)
  const me = r.entries.find((e) => e.addr === addr)
  if (!me) throw new Refuse('The house gnome is not in this round.')
  if (me.revealed) return { ok: true, already: true }
  const now = await chainNow(p)
  if (now < r.commitEnd + 1 || now >= r.revealEnd) throw new Refuse('Not in the reveal window.')
  const s = sealed(key, id)
  await send(w, 'Reveal', [String(id), String(s.pick), s.salt])
  return { ok: true, pick: s.pick }
}

async function settle(id: number) {
  const { p, w, addr } = await house()
  const r = await getRound(p, id)
  if (!r.entries.some((e) => e.addr === addr)) throw new Refuse('The house gnome is not in this round.')
  if (!r.settled) {
    if ((await chainNow(p)) < r.revealEnd + 1) throw new Refuse('The round has not ended yet.')
    await send(w, 'Settle', [String(id)])
  }
  // Keep the house funded: pull its winnings and refunds back into the wallet.
  const owed = Number((await p.evaluateExpression(TAPROOM, `Claimable(address(${goStr(addr)}))`)).match(/-?\d+/)?.[0] ?? 0)
  if (owed > 0) await send(w, 'Claim', []).catch(() => {})
  return { ok: true }
}

// Starter GNOT: a brand-new wallet (never used on chain, no GNOT) gets enough
// for its first fees, so new players can skip the faucet. The house always
// keeps RESERVE for its Taproom games.
const DRIP = 5_000_000
const RESERVE = 10_000_000

// Caps so scripts can't drain the house with throwaway wallets: per network
// address and per day in total (kept per server instance; best effort).
const DRIPS_PER_DAY = 25
const DRIPS_PER_IP = 2
let dripDay = ''
let dripsToday = 0
const dripsByIp = new Map<string, number>()

async function drip(player: string, ip: string) {
  const { p, w } = await house()
  if (!/^g1[0-9a-z]{38}$/.test(player)) throw new Refuse('bad address')
  const day = new Date().toISOString().slice(0, 10)
  if (day !== dripDay) { dripDay = day; dripsToday = 0; dripsByIp.clear() }
  if (dripsToday >= DRIPS_PER_DAY) throw new Refuse('Starter GNOT has run out for today. Use the faucet instead (see How to start).')
  if ((dripsByIp.get(ip) ?? 0) >= DRIPS_PER_IP) throw new Refuse('This network already got starter GNOT today. Use the faucet instead (see How to start).')
  const raw = await fetch(`${RPC}/abci_query?path=${encodeURIComponent('"auth/accounts/' + player + '"')}`).then((r) => r.json())
  const data = raw?.result?.response?.ResponseBase?.Data
  const acc = data ? JSON.parse(Buffer.from(data, 'base64').toString()) : null
  const base = acc?.BaseAccount
  if (base && (base.public_key || Number(base.sequence) > 0 || /\d+ugnot/.test(base.coins ?? ''))) {
    throw new Refuse('This wallet is not brand new, so it does not need starter GNOT.')
  }
  if ((await w.getBalance('ugnot')) < DRIP + RESERVE) throw new Refuse('Starter GNOT has run out for today. Use the faucet instead.')
  dripsToday++
  dripsByIp.set(ip, (dripsByIp.get(ip) ?? 0) + 1)
  await w.transferFunds(player, new Map([['ugnot', DRIP]]), COMMIT, FEE)
  return { ok: true, sent: DRIP }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export async function GET() {
  try {
    const { w, addr } = await house()
    return json({ house: addr, balance: await w.getBalance('ugnot') })
  } catch (e) {
    return json({ error: String((e as Error).message) }, 503)
  }
}

export async function POST(req: Request) {
  let body: { action?: string; round?: number; player?: string }
  try { body = await req.json() } catch { return json({ error: 'bad request' }, 400) }
  const id = Number(body.round)
  if (!['drip', 'can'].includes(String(body.action)) && (!Number.isInteger(id) || id < 0)) return json({ error: 'bad round' }, 400)
  try {
    // Asked before the player pays into a round, so a refusal costs them nothing.
    if (body.action === 'can') { await eligible(String(body.player ?? '')); return json({ ok: true }) }
    if (body.action === 'drip') {
      const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
      return json(await drip(String(body.player ?? ''), ip))
    }
    if (body.action === 'join') return json(await join(id, String(body.player ?? '')))
    if (body.action === 'reveal') return json(await reveal(id))
    if (body.action === 'settle') return json(await settle(id))
    return json({ error: 'unknown action' }, 400)
  } catch (e) {
    if (e instanceof Refuse) return json({ error: e.message }, 409)
    const log = String((e as { log?: string }).log ?? '')
    const why = log.match(/panic: ([^\n]+)/)?.[1] ?? (e as Error).message
    console.error('house', body.action, id, why)
    return json({ error: (body.action === 'drip' ? 'Could not send starter GNOT: ' : 'The house gnome could not play: ') + why }, 502)
  }
}
