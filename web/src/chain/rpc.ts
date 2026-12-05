import { HEARTH, RPC } from './config'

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
export const getStats = async (): Promise<Stats> => JSON.parse(await qevalString(HEARTH, 'Stats()'))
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
