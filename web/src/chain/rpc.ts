import { HEARTH, NFT, RPC } from './config'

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
export const getStops = async (): Promise<Stop[]> => JSON.parse(await qevalString(HEARTH, 'StopsJSON()'))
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
