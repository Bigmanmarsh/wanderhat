import { useEffect, useState } from 'react'
import { call } from '../chain/adena'
import { qeval, qevalString } from '../chain/rpc'

export const TAPROOM = 'gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2'

type Entry = { addr: string; revealed: boolean }
type Round = { id: number; start: number; commitEnd: number; revealEnd: number; settled: boolean; entries: Entry[] }
type Seat = { round: number; pick: number; salt: string }

const key = (a: string) => `wanderhat.taproom.${a}`
const loadSeat = (a: string): Seat | null => { try { return JSON.parse(localStorage.getItem(key(a)) || 'null') } catch { return null } }
const saveSeat = (a: string, s: Seat | null) => { try { s ? localStorage.setItem(key(a), JSON.stringify(s)) : localStorage.removeItem(key(a)) } catch { /* ignore */ } }
const now = () => Math.floor(Date.now() / 1000)
// The chain's clock runs a little behind ours, so wait this long past each
// deadline before sending Reveal or Settle (otherwise the chain refuses them).
const SKEW = 20
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

async function roundCount() { return Number((await qeval(TAPROOM, 'RoundCount()')).match(/\d+/)![0]) }
async function getRound(id: number): Promise<Round> { return JSON.parse(await qevalString(TAPROOM, `RoundJSON(${id})`)) }
async function openRounds(): Promise<Round[]> {
  const n = await roundCount()
  const from = Math.max(0, n - 20)
  const list: Round[] = JSON.parse(await qevalString(TAPROOM, `RoundsJSON(${from}, 20)`))
  return list.filter((r) => !r.settled && now() < r.commitEnd - 30 && r.entries.length < 10)
}
function newSalt() { return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('') }

/** Guides a player through one Taproom round: join, reveal, settle. */
export default function TaproomPanel({ addr, run, busy }: {
  addr: string; busy: string
  run: (label: string, fn: () => Promise<void>, ok: string) => Promise<void>
}) {
  const [seat, setSeat] = useState<Seat | null>(() => loadSeat(addr))
  const [round, setRound] = useState<Round | null>(null)
  const [open, setOpen] = useState<Round[] | null>(null)
  const [, tick] = useState(0)
  const [pick, setPick] = useState('33')
  const [owed, setOwed] = useState(0)
  // Switching wallets in Adena changes addr: load that wallet's own sealed pick.
  const [seatOf, setSeatOf] = useState(addr)
  if (seatOf !== addr) { setSeatOf(addr); setSeat(loadSeat(addr)); setRound(null); setOpen(null); setOwed(0) }

  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    let live = true
    const load = () => (seat ? getRound(seat.round).then((r) => live && setRound(r)) : openRounds().then((o) => live && setOpen(o))).catch(() => {})
    const loadOwed = () => qeval(TAPROOM, `Claimable(address(${JSON.stringify(addr)}))`)
      .then((raw) => live && setOwed(Number(raw.match(/-?\d+/)?.[0] ?? 0))).catch(() => {})
    load(); loadOwed()
    const t = setInterval(() => { load(); loadOwed() }, 10000)
    return () => { live = false; clearInterval(t) }
  }, [seat, addr])

  const join = (roundId: number | null) => {
    const p = Number(pick)
    if (!Number.isInteger(p) || p < 0 || p > 100) return run('tap', async () => { throw new Error('Pick a whole number from 0 to 100.') }, '')
    return run('tap', async () => {
      let id = roundId
      if (id === null) {
        id = await roundCount()
        await call(addr, TAPROOM, 'NewRound', ['300', '300', '0'], { gas: 30_000_000 })
      }
      const salt = newSalt()
      const commit = await qevalString(TAPROOM, `CommitHash(${id}, address(${JSON.stringify(addr)}), ${p}, ${JSON.stringify(salt)})`)
      const s = { round: id, pick: p, salt }
      // Keep the sealed pick before sending: if Adena reports an error for a
      // join that actually landed, the salt would otherwise be lost and the
      // player could never reveal.
      saveSeat(addr, s)
      const joined = () => getRound(id!).then((r) => r.entries.some((e) => e.addr === addr))
      try {
        await call(addr, TAPROOM, 'Join', [String(id), commit], { gas: 30_000_000, send: '1000000ugnot', landed: joined })
      } catch (e) {
        if (!(await joined().catch(() => false))) { saveSeat(addr, null); throw e }
      }
      setSeat(s)
    }, 'You are in! Your pick is sealed. Come back when the reveal window opens.')
  }

  const reveal = () => seat && run('tap', () => call(addr, TAPROOM, 'Reveal', [String(seat.round), String(seat.pick), seat.salt], { gas: 30_000_000 }),
    'Revealed. When the round ends, press Settle.')
  const settle = () => seat && run('tap', async () => {
    await call(addr, TAPROOM, 'Settle', [String(seat.round)], { gas: 40_000_000 })
    saveSeat(addr, null); setSeat(null)
  }, 'Round settled. If 2 or more players revealed, press Visit to get your stamp. If not, the round was void and your 1 GNOT is waiting to be collected.')

  const collect = () => run('tap', async () => {
    await call(addr, TAPROOM, 'Claim', [], { gas: 30_000_000 })
    setOwed(0)
  }, 'Collected. The GNOT is back in your wallet.')
  const collectBtn = owed > 0 && (
    <button className="btn ghost small" disabled={busy === 'tap'} onClick={collect}>
      Collect {(owed / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 })} GNOT from Taproom
    </button>
  )

  const b = busy === 'tap'
  if (!seat) {
    return (
      <div className="tap">
        <label>Your pick (0 to 100): <input value={pick} onChange={(e) => setPick(e.target.value)} size={4} inputMode="numeric" /></label>
        {open === null ? <span className="muted small">Looking for open rounds…</span> : open.length > 0 ? (
          <button className="btn small" disabled={b} onClick={() => join(open[0].id)}>
            Join round #{open[0].id} ({open[0].entries.length} in, closes in {mmss(open[0].commitEnd - now())})
          </button>
        ) : (
          <button className="btn small" disabled={b} onClick={() => join(null)}>Start a round and join (1 GNOT)</button>
        )}
        {collectBtn}
        <p className="muted small">Bring a friend: a round only counts if at least 2 players reveal.</p>
      </div>
    )
  }
  if (!round) return <span className="muted small">Loading round #{seat.round}…</span>
  const me = round.entries.find((e) => e.addr === addr)
  const t = now()
  return (
    <div className="tap">
      <b>Round #{round.id}</b> · {round.entries.length} players · your pick {seat.pick}
      {t < round.commitEnd + SKEW && <p className="small">Waiting for others to join. Reveal opens in <b>{mmss(round.commitEnd + SKEW - t)}</b>.</p>}
      {t >= round.commitEnd + SKEW && t < round.revealEnd && (me?.revealed
        ? <p className="small">Revealed ✓. Round ends in <b>{mmss(round.revealEnd + SKEW - t)}</b>.</p>
        : <button className="btn small" disabled={b} onClick={reveal}>Reveal my pick ({mmss(round.revealEnd - t)} left)</button>)}
      {t >= round.revealEnd && t < round.revealEnd + SKEW && !round.settled && <p className="small">Round closing… Settle opens in <b>{mmss(round.revealEnd + SKEW - t)}</b>.</p>}
      {t >= round.revealEnd + SKEW && !round.settled && <button className="btn small" disabled={b} onClick={settle}>Settle the round</button>}
      {collectBtn}
      {round.settled && <button className="btn ghost small" onClick={() => { saveSeat(addr, null); setSeat(null) }}>Round over, play again</button>}
    </div>
  )
}
