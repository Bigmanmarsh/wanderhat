import { APP, HEARTH, IS_MAINNET, NFT, NS, PERKS, PERKS2, QUESTS, RPC, TTT, levelFor } from './config'

const enc = new TextEncoder()
const hex = (s: string) => Array.from(enc.encode(s), (b) => b.toString(16).padStart(2, '0')).join('')

function b64ToUtf8(b64: string) {
  const bin = atob(b64)
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

async function abci(path: string, data: string, tries = 3): Promise<string> {
  const url = `${RPC}/abci_query?path=${encodeURIComponent(`"${path}"`)}&data=0x${hex(data)}`
  let last: unknown
  for (let i = 0; i < tries; i++) {
    try {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), 15000)
      const r = await fetch(url, { signal: ctl.signal })
      clearTimeout(t)
      const j = await r.json()
      const res = j.result.response.ResponseBase
      if (res.Error) throw new Error(res.Log?.split('\n').find((l: string) => l.includes('Data:')) ?? 'query failed')
      return res.Data ? b64ToUtf8(res.Data) : ''
    } catch (e) {
      last = e
      await new Promise((ok) => setTimeout(ok, 400 * (i + 1)))
    }
  }
  throw last
}

export const qrender = (pkg: string, path = '') => abci('vm/qrender', `${pkg}:${path}`, 2)

/** Evaluates a read-only expression and returns the raw Go value text. */
export const qeval = (pkg: string, expr: string) => abci('vm/qeval', `${pkg}.${expr}`)

/** qeval for a function returning a string: unwraps ("..." string). */
export async function qevalString(pkg: string, expr: string): Promise<string> {
  const raw = await qeval(pkg, expr)
  const m = raw.match(/^\((".*") string\)\s*$/s)
  if (!m) throw new Error('unexpected reply: ' + raw.slice(0, 80))
  return JSON.parse(m[1])
}

export async function qevalBool(pkg: string, expr: string): Promise<boolean> {
  return (await qeval(pkg, expr)).startsWith('(true')
}

const goStr = (s: string) => JSON.stringify(s)

export type Gnome = {
  addr: string; hatched: boolean; seed: string; tier: string; founder: boolean
  level: number; items: string[]; stamps: string[]; crawls: string[]; claimable: number
}
export type Stop = {
  key: string; name: string; app: string; checker: string; item: string
  category: string; how: string; active: boolean; claims: number
}
export type Stats = {
  gnomes: number; hatched: number; stamps: number; founders: number
  crawls: number; stops: number; realUsers: number
}

export async function getGnome(addr: string): Promise<Gnome | null> {
  const s = await qevalString(HEARTH, `GnomeJSON(${goStr(addr)})`)
  return s === 'null' ? null : JSON.parse(s)
}
// Some stop texts were written for testnet. On mainnet, say plainly what costs real GNOT.
const MAINNET_HOW: Record<string, string> = {
  taproom: 'A guessing game: closest to 2/3 of the average wins the pot. On mainnet, entering costs 1 real GNOT, and you play other real players (no house bot). If fewer than 2 players reveal, the round is void and you collect your GNOT back.',
}
/** Every stop at the Hearth, quest stops included. */
export const getAllStops = async (): Promise<Stop[]> => JSON.parse(await qevalString(HEARTH, 'StopsJSON()'))
/** The app stops (quest tasks like taproom-2 are shown under their stop instead). */
export const getStops = async (): Promise<Stop[]> => {
  // Harder tiers (taproom-2, tictactoe-3 ...) show under their stop, not as stops of their own.
  const list: Stop[] = (await getAllStops()).filter((s) => s.checker !== QUESTS && !/-[2-9]$/.test(s.key))
  return IS_MAINNET ? list.map((s) => (MAINNET_HOW[s.key] ? { ...s, how: MAINNET_HOW[s.key] } : s)) : list
}
/** Realm Stats() counts every stop ever added; show only the ones switched on. */
export async function getStats(): Promise<Stats> {
  const [st, stops] = await Promise.all([qevalString(HEARTH, 'Stats()').then(JSON.parse), getStops().catch(() => null)])
  if (stops) st.stops = stops.filter((s) => s.active).length
  return st
}
export const isReady = (checker: string, addr: string) => qevalBool(checker, `Ready(${goStr(addr)})`)

/** Pulls every markdown image (data URI) out of a Render page. */
export function imagesIn(md: string): string[] {
  return Array.from(md.matchAll(/!\[[^\]]*\]\((data:image\/svg\+xml[^)\s]+)\)/g), (m) => m[1])
}

export async function gnomeImage(addr: string): Promise<string | null> {
  return imagesIn(await qrender(HEARTH, `gnome/${addr}`))[0] ?? null
}

export async function gardenPage(page: number) {
  const md = await qrender(HEARTH, `garden?page=${page}`)
  const img = imagesIn(md)[0] ?? null
  const rows = Array.from(md.matchAll(/^(\d+)\. \[[^\]]+\]\([^)]*gnome\/(g1[0-9a-z]+)\) · (\w+) · (\d+) stamps/gm), (m) => ({
    n: Number(m[1]), addr: m[2], tier: m[3], stamps: Number(m[4]),
  }))
  const more = /\[Next\]/.test(md)
  return { img, rows, more }
}

/** Same rule as gnomeart.LevelFor on chain: 3, 7 and 13 stamps. */
export { levelFor }
export type Ranked = { rank: number; n: number; addr: string; tier: string; stamps: number; level: number }
/** Every gnome, ranked by stamps (so by level), ties broken by who joined first. The deployer wallet is left out. */
export async function leaderboard(): Promise<Ranked[]> {
  const all: { n: number; addr: string; tier: string; stamps: number }[] = []
  for (let p = 1; p <= 20; p++) {
    const d = await gardenPage(p)
    all.push(...d.rows)
    if (!d.more) break
  }
  return all.filter((r) => r.addr !== NS && r.tier !== 'egg')
    .sort((a, b) => b.stamps - a.stamps || a.n - b.n)
    .map((r, i) => ({ ...r, rank: i + 1, level: levelFor(r.stamps) }))
}

export type Perk = { id: number; owner: string; title: string; link: string; minLevel: number; perGnome: number; pool: number; claims: number; closed: boolean; realm: string }
/** Perks from v2 (levels 1 to 10) then v1 (levels 1 to 3). null when neither realm is on this network. */
export async function getPerks(): Promise<Perk[] | null> {
  const read = async (realm: string): Promise<Perk[] | null> => {
    try { return (JSON.parse(await qevalString(realm, 'PerksJSON()')) as Perk[]).map((p) => ({ ...p, realm })) } catch { return null }
  }
  const [v2, v1] = await Promise.all([read(PERKS2), read(PERKS)])
  if (!v2 && !v1) return null
  return [...(v2 ?? []), ...(v1 ?? [])]
}
export const hasClaimedPerk = (addr: string, p: Perk) => qevalBool(p.realm, `HasClaimed(${goStr(addr)}, ${p.id})`)

export type QuestProgress = Record<string, { have: number; need: number; stamped: boolean }>

/** Tic-tac-toe: a game's board ("X.O......"), state and move count. */
export async function tttBoard(id: number): Promise<{ board: string; state: string; moves: number }> {
  const raw = await qeval(APP.tictactoe, `Board(${id})`)
  const m = raw.match(/^\("([.XO]{9})" string\)\s*\("([^"]*)" string\)\s*\((\d+) int\)/)
  if (!m) throw new Error('Could not read the board.')
  return { board: m[1], state: m[2], moves: Number(m[3]) }
}
/** The newest game this wallet started (from the app's home page, which lists the latest 20). */
export async function tttLatest(addr: string): Promise<number | null> {
  const md = await qrender(APP.tictactoe, '')
  for (const line of md.split('\n')) {
    const m = line.match(/^\| \[(\d+)\]\([^)]*\) \| (g1[a-z0-9]+) \| ([^|]+) \|/)
    if (m && m[2] === addr) return Number(m[1])
  }
  return null
}
export type TttStats = { played: number; draws: number; wins: number }
/** Games our checker has counted for a wallet; null while the checker isn't live. */
export async function tttStats(addr: string): Promise<TttStats | null> {
  try { return JSON.parse(await qevalString(TTT, `StatsJSON(address(${goStr(addr)}))`)) } catch { return null }
}
/** Every quest's progress for a wallet in one read; null while the quests realm isn't live. */
export async function questProgress(addr: string): Promise<QuestProgress | null> {
  try {
    const list: { key: string; have: number; need: number; stamped: boolean }[] =
      JSON.parse(await qevalString(QUESTS, `ProgressJSON(address(${goStr(addr)}))`))
    return Object.fromEntries(list.map(({ key, ...r }) => [key, r]))
  } catch { return null }
}

export async function recentActivity(): Promise<string[]> {
  const md = await qrender(HEARTH, '')
  const sec = md.split('## Lately at the Hearth')[1]
  if (!sec) return []
  return sec.split('\n## ')[0].split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2))
}

/** Hearthstitch: is this cell already this colour? (avoids a doomed tx) */
export async function stitchColor(x: number, y: number): Promise<number> {
  const raw = await qeval('gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch', `ColorAt(${x}, ${y})`)
  return Number(raw.match(/-?\d+/)?.[0] ?? -1)
}

export type Crawl = {
  id: string; owner: string; title: string; stops: string[]; private: boolean; hidden: boolean
  invitees: string[]; created: number; pool: number; perFinish: number; joined: number; finishers: string[]
}

// The Hearth has no CrawlsJSON getter, but a read query may run a small
// function inside the realm, so we build the JSON there (read-only, no fee).
const CRAWL_FN = [
  'func(c *crawl) string {',
  'l := func(xs []string) string { s := ""; for i, x := range xs { if i > 0 { s += "," }; s += q(x) }; return "[" + s + "]" };',
  'b := func(v bool) string { if v { return "true" }; return "false" };',
  'return "{\\"id\\":" + q(c.ID) + ",\\"owner\\":" + q(c.Owner) + ",\\"title\\":" + q(c.Title) + ",\\"stops\\":" + l(c.Stops) +',
  '",\\"private\\":" + b(c.Private) + ",\\"hidden\\":" + b(c.Hidden) + ",\\"invitees\\":" + l(c.Invitees) +',
  '",\\"created\\":" + itoa64(c.Created) + ",\\"pool\\":" + itoa64(c.Pool) + ",\\"perFinish\\":" + itoa64(c.PerFinish) +',
  '",\\"joined\\":" + itoa(c.Joined) + ",\\"finishers\\":" + l(c.Finishers) + "}" }',
].join(' ')

/** Newest crawls first (up to 60), including private ones; filter on the page. */
export async function getCrawls(): Promise<Crawl[]> {
  const expr = `func() string { f := ${CRAWL_FN}; s := ""; n := 0; for i := len(crawlOrder) - 1; i >= 0 && n < 60; i-- { if n > 0 { s += "," }; s += f(getCrawl(crawlOrder[i])); n++ }; return "[" + s + "]" }()`
  return JSON.parse(await qevalString(HEARTH, expr))
}

export async function getCrawl(id: string): Promise<Crawl | null> {
  if (!/^\d+$/.test(id)) return null
  const expr = `func() string { c := getCrawl(${goStr(id)}); if c == nil { return "null" }; f := ${CRAWL_FN}; return f(c) }()`
  const s = await qevalString(HEARTH, expr)
  return s === 'null' ? null : JSON.parse(s)
}

export const crawlCount = async () => Number((await qeval(HEARTH, 'nextCrawlID')).match(/\d+/)?.[0] ?? 0)

/** The wallet's gnome NFT id: "" if not minted, null if the NFT realm isn't live yet. */
export async function nftOf(addr: string): Promise<string | null> {
  try { return await qevalString(NFT, `TokenOf(address(${goStr(addr)}))`) } catch { return null }
}

/**
 * Seconds to add to this computer's clock to get the chain's clock. Taproom's
 * windows are in block time, and testnet blocks can lag real time by minutes.
 */
let clockOffset = 0
let clockAt = 0
export async function syncChainClock(): Promise<void> {
  if (Date.now() - clockAt < 30_000) return
  clockAt = Date.now()
  try {
    const r = await fetch(`${RPC}/status`).then((x) => x.json())
    const t = Date.parse(r.result.sync_info.latest_block_time) / 1000
    if (Number.isFinite(t)) clockOffset = Math.min(0, t - Date.now() / 1000)
  } catch { /* keep the last offset */ }
}
export const chainNow = () => Math.floor(Date.now() / 1000 + clockOffset)

// ---------------- invite links ----------------
// A private crawl can be joined by link: the chain keeps only the sha256 of a
// random code; the code travels in the link (…/crawls/7?invite=CODE).

/** True if this Hearth has invite links (the mainnet Hearth does; testnet v1 does not). */
export const linksSupported = () => qeval(HEARTH, 'CrawlHasLink("0")').then(() => true).catch(() => false)
export const crawlHasLink = (id: string) => qeval(HEARTH, `CrawlHasLink(${JSON.stringify(id)})`).then((r) => r.includes('true')).catch(() => false)

export function newInviteCode(): string {
  const b = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(b, (x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('')
}
export async function hashInvite(code: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))
  return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, '0')).join('')
}
const inviteKey = (id: string) => `wh-invite-${HEARTH}-${id}`
export const savedInvite = (id: string) => { try { return localStorage.getItem(inviteKey(id)) } catch { return null } }
export const saveInvite = (id: string, code: string) => { try { localStorage.setItem(inviteKey(id), code) } catch { /* private mode */ } }

// ---- crawl host tools (read-only, no fee) ----

/** For one crawl: how many gnomes joined, how many of them hold each route stamp,
 *  and how many hold 0, 1, … all route stamps. Runs as a read inside the Hearth. */
export async function crawlFunnel(id: string, stops: string[]): Promise<{ joined: number; perStop: number[]; reached: number[] }> {
  const st = stops.map((s) => JSON.stringify(s)).join(',')
  const expr = `func() string { k0 := ${JSON.stringify(id)}; st := []string{${st}}; n := 0; per := make([]int, len(st)); dist := make([]int, len(st)+1); ` +
    `joinedAt.Iterate(k0+"/", k0+"0", func(key string, _ any) bool { a := key[len(k0)+1:]; n++; got := 0; for i, s := range st { if HasStamp(a, s) { per[i]++; got++ } }; dist[got]++; return false }); ` +
    `out := itoa(n); for _, x := range per { out += "," + itoa(x) }; out += "|"; for i, x := range dist { if i > 0 { out += "," }; out += itoa(x) }; return out }()`
  const raw = await qevalString(HEARTH, expr)
  const [a, b] = raw.split('|')
  const nums = a.split(',').map(Number)
  return { joined: nums[0], perStop: nums.slice(1), reached: b.split(',').map(Number) }
}

/** Has this wallet finished this crawl? Other Gno apps can call the same function. */
export const finishedCrawl = (addr: string, id: string) =>
  qeval(HEARTH, `FinishedCrawl(${JSON.stringify(addr)}, ${JSON.stringify(id)})`).then((r) => r.includes('true'))
