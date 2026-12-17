import { useEffect, useRef, useState } from 'react'
import { call, callMany } from '../chain/adena'
import { chainNow, qeval, qevalString, syncChainClock } from '../chain/rpc'
import { account, houseApi, houseInfo } from '../chain/house'

export const TAPROOM = 'gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2'

type Entry = { addr: string; revealed: boolean; pick?: number }
type Round = { id: number; start: number; commitEnd: number; revealEnd: number; settled: boolean; entries: Entry[]; winners?: string[] }
type Seat = { round: number; pick: number; salt: string; at?: number }

const key = (a: string) => `wanderhat.taproom.${a}`
const loadSeat = (a: string): Seat | null => { try { return JSON.parse(localStorage.getItem(key(a)) || 'null') } catch { return null } }
const saveSeat = (a: string, s: Seat | null) => { try { s ? localStorage.setItem(key(a), JSON.stringify(s)) : localStorage.removeItem(key(a)) } catch { /* ignore */ } }
// Time on the chain's clock (synced from the latest block), plus a small margin
// past each deadline before sending Reveal or Settle, for the next block.
const now = chainNow
const SKEW = 8
// A private room stays open longer, so a friend has time to open the link,
// connect a wallet and join: 30 minutes to join, then 15 to reveal.
const ROOM_JOIN = 1800
const ROOM_REVEAL = 900
const isRoom = (r: { start: number; commitEnd: number }) => r.commitEnd - r.start > 600
export const roomLink = (id: number) => `${window.location.origin}/taproom?room=${id}`
const inviteParam = () => { const n = Number(new URLSearchParams(window.location.search).get('room')); return Number.isInteger(n) && n >= 0 && new URLSearchParams(window.location.search).has('room') ? n : null }
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

async function roundCount() { return Number((await qeval(TAPROOM, 'RoundCount()')).match(/\d+/)![0]) }
async function getRound(id: number): Promise<Round> { return JSON.parse(await qevalString(TAPROOM, `RoundJSON(${id})`)) }
async function openRounds(): Promise<Round[]> {
  const n = await roundCount()
  const from = Math.max(0, n - 20)
  const list: Round[] = JSON.parse(await qevalString(TAPROOM, `RoundsJSON(${from}, 20)`))
  // Private rooms (longer join window) are left out of the public quick-join.
  return list.filter((r) => !r.settled && !isRoom(r) && now() < r.commitEnd - 30 && r.entries.length < 10)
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
  const [house, setHouse] = useState<string | null>(null)
  const asked = useRef('')
  const [invite, setInvite] = useState<number | null>(inviteParam)
  const [invited, setInvited] = useState<Round | null | 'gone'>(null)
  const [code, setCode] = useState('')
  const [look, setLook] = useState(0) // bumps on Find room, so the same number is looked up again
  const inviteRef = useRef<HTMLDivElement>(null)
  const findRoom = () => { if (code === '') return; setInvited(null); setInvite(Number(code)); setLook((n) => n + 1) }
  useEffect(() => { if (look > 0 && invited !== null) inviteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [invited, look])
  useEffect(() => {
    if (invite === null) { setInvited(null); return }
    let live = true
    getRound(invite).then((r) => live && setInvited(r)).catch(() => live && setInvited('gone'))
    return () => { live = false }
  }, [invite, seat, look])
  useEffect(() => { houseInfo().then(setHouse) }, [])
  // Switching wallets in Adena changes addr: load that wallet's own sealed pick.
  const [seatOf, setSeatOf] = useState(addr)
  if (seatOf !== addr) { setSeatOf(addr); setSeat(loadSeat(addr)); setRound(null); setOpen(null); setOwed(0) }

  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    let live = true
    // A seat is kept before Adena is asked, so it survives a lost reply. If
    // the join never happened (popup declined or closed), drop it after a
    // minute so the player is back at the start instead of stuck.
    const stale = () => !seat?.at || Date.now() - seat.at > 60_000
    const drop = () => { if (live) { saveSeat(addr, null); setSeat(null); setRound(null) } }
    const load = () => (seat
      ? getRound(seat.round)
        .then((r) => { if (!live) return; if (!r.entries.some((e) => e.addr === addr) && stale()) drop(); else setRound(r) })
        .catch(() => { if (stale()) drop() })
      : openRounds().then((o) => live && setOpen(o))).catch(() => {})
    const loadOwed = () => qeval(TAPROOM, `Claimable(address(${JSON.stringify(addr)}))`)
      .then((raw) => live && setOwed(Number(raw.match(/-?\d+/)?.[0] ?? 0))).catch(() => {})
    load(); loadOwed(); syncChainClock()
    const t = setInterval(() => { load(); loadOwed(); syncChainClock() }, 10000)
    return () => { live = false; clearInterval(t) }
  }, [seat, addr])

  const join = (roundId: number | null, withHouse = false, room = false) => {
    const p = Number(pick)
    if (!Number.isInteger(p) || p < 0 || p > 100) return run('tap', async () => { throw new Error('Pick a whole number from 0 to 100.') }, '')
    const fresh0 = roundId === null
    return run('tap', async () => {
      // Check the wallet first: Adena's own error (InsufficientCoinsError) doesn't say what's missing.
      const need = fresh0 ? 1_300_000 : 1_100_000
      const acct = await account(addr).catch(() => undefined)
      if (acct && acct.coins < need) throw new Error(`You have ${(acct.coins / 1e6).toFixed(2)} GNOT. ${fresh0 ? 'Starting a room' : 'Joining'} needs about ${(need / 1e6).toFixed(2)} GNOT: the 1 GNOT entry (returned if the round is void), plus the network fee${fresh0 ? ' and a small storage deposit for the new round' : ''}. Add a little GNOT to this wallet and try again.`)
      // Ask the house first, so a refusal (e.g. already played today) costs nothing.
      if (withHouse) await houseApi({ action: 'can', player: addr })
      const fresh = roundId === null
      // A new round gets the next id; start it and join it in ONE popup.
      const id = fresh ? await roundCount() : roundId
      const salt = newSalt()
      const commit = await qevalString(TAPROOM, `CommitHash(${id}, address(${JSON.stringify(addr)}), ${p}, ${JSON.stringify(salt)})`)
      const s = { round: id, pick: p, salt, at: Date.now() }
      // Keep the sealed pick before sending: if Adena reports an error for a
      // join that actually landed, the salt would otherwise be lost and the
      // player could never reveal.
      saveSeat(addr, s)
      const joined = () => getRound(id).then((r) => r.entries.some((e) => e.addr === addr))
      try {
        const joinStep = { pkg: TAPROOM, func: 'Join', args: [String(id), commit], send: '1000000ugnot' }
        // A house game is short (1 minute to seal, 5 to reveal); a round for real players stays open longer.
        const start = { pkg: TAPROOM, func: 'NewRound', args: withHouse ? ['60', '300', '0'] : room ? [String(ROOM_JOIN), String(ROOM_REVEAL), '0'] : ['300', '300', '0'] }
        await callMany(addr, fresh ? [start, joinStep] : [joinStep], { gas: fresh ? 60_000_000 : 30_000_000, landed: joined })
      } catch (e) {
        if (!(await joined().catch(() => false))) { saveSeat(addr, null); throw e }
      }
      setSeat(s)
      if (withHouse) {
        try { await houseApi({ action: 'join', round: id, player: addr }) } catch (e) {
          throw new Error(`${(e as Error).message} Your round stays open for real players.`)
        }
      }
    }, room && roundId === null
      ? 'Your room is open! Send the invite link (or the room code) to whoever you want to play. They have 30 minutes to join.'
      : withHouse
      ? 'You are in against the house gnome! Both picks are sealed. In about a minute Adena will ask you to reveal your pick: approve it (you have 5 minutes). Keep this page open.'
      : 'You are in! Your pick is sealed. Come back when the reveal window opens.')
  }

  // When the house gnome is in the round, the page asks it to reveal and then
  // settles the round for the player (no extra wallet popup). Retries on each reload.
  const houseIn = !!(round && house && round.entries.some((e) => e.addr === house))
  useEffect(() => {
    if (!round || !houseIn || round.settled) return
    const t = now()
    const hs = round.entries.find((e) => e.addr === house)!
    const action = t >= round.revealEnd + SKEW ? 'settle' : t >= round.commitEnd + SKEW && !hs.revealed ? 'reveal' : ''
    const k = `${round.id}:${action}`
    if (!action || asked.current === k) return
    asked.current = k
    houseApi({ action, round: round.id })
      .then(() => getRound(round.id).then(setRound))
      .catch(() => {})
      .finally(() => { if (asked.current === k) asked.current = '' })
  }, [round, houseIn, house])

  const reveal = () => seat && run('tap', () => call(addr, TAPROOM, 'Reveal', [String(seat.round), String(seat.pick), seat.salt], { gas: 30_000_000 }),
    'Revealed. When the round ends, press Settle.')
  // Reveal can only be signed by the player (the sealed pick is tied to their
  // address), so it can't happen fully on its own. Instead, the moment the
  // reveal window opens the page asks Adena for the signature by itself, once
  // per round, and flashes the tab title so a player on another tab notices.
  const me0 = round?.entries.find((e) => e.addr === addr)
  const revealDue = !!(seat && round && !round.settled && me0 && !me0.revealed &&
    now() >= round.commitEnd + SKEW && now() < round.revealEnd)
  const autoAsked = useRef(-1)
  useEffect(() => {
    if (!revealDue || !seat || autoAsked.current === seat.round || busy) return
    autoAsked.current = seat.round
    reveal()
  }, [revealDue, seat, busy])
  useEffect(() => {
    if (!revealDue) return
    const base = document.title
    let on = false
    const t = setInterval(() => { on = !on; document.title = on ? '🔔 Reveal your Taproom pick!' : base }, 1000)
    return () => { clearInterval(t); document.title = base }
  }, [revealDue])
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
        <p className="small how-tap">
          <b>How it works:</b> everyone secretly picks 0 to 100. The pick closest to <b>⅔ of the average</b> wins the pot.
          Example: picks 30 and 60 → average 45 → target 30, so 30 wins. Tip: low picks win.
        </p>
        <label>Your pick (0 to 100): <input value={pick} onChange={(e) => setPick(e.target.value)} size={4} inputMode="numeric" /></label>
        <div ref={inviteRef}>{invite !== null && invited === null && <p className="small muted">Looking up room #{invite}…</p>}
        {invite !== null && invited !== null && (invited === 'gone' || invited.settled || now() >= invited.commitEnd - 15
          ? <p className="small">Room #{invite} is closed for joining. Ask your friend to start a new room and send you the new link.</p>
          : invited.entries.some((e) => e.addr === addr)
            ? <p className="small">You are already in room #{invite}.</p>
            : <p className="small invite"><b>You're invited to room #{invite}</b> ({invited.entries.length} in, closes in {mmss(invited.commitEnd - now())}). Choose your pick, then:{' '}
                <button className="btn small" disabled={b} onClick={() => join(invite)}>Join room #{invite} (1 GNOT)</button></p>)}</div>
        {house && (
          <button className="btn small" disabled={b} onClick={() => join(null, true)}>Play the house gnome now (1 GNOT)</button>
        )}
        <button className="btn small" disabled={b} onClick={() => join(null, false, true)}>Start a private room & invite friends (1 GNOT)</button>
        {open === null ? <span className="muted small">Looking for open rounds…</span> : open.length > 0 ? (
          <button className={house ? 'btn ghost small' : 'btn small'} disabled={b} onClick={() => join(open[0].id)}>
            Join real players in round #{open[0].id} ({open[0].entries.length} in, closes in {mmss(open[0].commitEnd - now())})
          </button>
        ) : (
          <button className={house ? 'btn ghost small' : 'btn small'} disabled={b} onClick={() => { if (!house || confirm('Start a round for REAL players? It only counts if another person joins within 5 minutes and both reveal. (Want to play now? Cancel and press "Play the house gnome now".)')) join(null) }}>Start a round for real players (1 GNOT)</button>
        )}
        <span className="small">Have a room code?{' '}
          <input value={code} onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') findRoom() }} size={6} inputMode="numeric" placeholder="e.g. 42" />{' '}
          <button className="btn ghost small" disabled={code === ''} onClick={findRoom}>Find room</button>
        </span>
        {collectBtn}
        <p className="muted small">
          A private room gives you a link to send to whoever you want to play: friends have 30 minutes to join.
          A round only counts if at least 2 players reveal.
          {house && ' No one around? The house gnome (a bot) plays you: once a day, gnome owners only. It knows the trick and always picks 0, so the best you can do is tie and get your GNOT back. Win or lose, a finished round earns your Taproom stamp.'}
        </p>
      </div>
    )
  }
  const cancelSeat = () => run('tap', async () => {
    const r = await getRound(seat.round).catch(() => null)
    if (r?.entries.some((e) => e.addr === addr)) throw new Error('You are already in this round on the chain, so it can\'t be cancelled. Keep this page open to reveal your pick.')
    saveSeat(addr, null); setSeat(null); setRound(null)
  }, 'Cancelled. Pick how you want to play.')
  if (!round) return (
    <span className="muted small">Loading round #{seat.round}… <button className="btn ghost small" disabled={b} onClick={cancelSeat}>Cancel</button></span>
  )
  const alone = !round.settled && round.entries.length === 1 && round.entries[0].addr === addr
  const bringHouse = () => run('tap', async () => {
    await houseApi({ action: 'can', player: addr })
    await houseApi({ action: 'join', round: round.id, player: addr })
    setRound(await getRound(round.id))
  }, 'The house gnome joined your round. In about a minute Adena will ask you to reveal your pick.')
  const me = round.entries.find((e) => e.addr === addr)
  const t = now()
  // Where the player is: 0 join, 1 reveal, 2 settle & collect, 3 stamp.
  const revealed = !!me?.revealed
  const stage = round.settled ? 3 : t >= round.revealEnd ? 2 : t >= round.commitEnd ? 1 : 0
  const steps = [
    { label: 'Joined', done: true, now: stage === 0 && !alone, wait: t < round.commitEnd ? `reveal opens in ${mmss(round.commitEnd + SKEW - t)}` : '' },
    { label: 'Reveal your pick', done: revealed, now: stage === 1 && !revealed, wait: stage === 1 && !revealed ? `${mmss(round.revealEnd - t)} left` : '' },
    { label: 'Settle & collect', done: round.settled, now: stage === 2, wait: stage === 1 && revealed ? `round ends in ${mmss(round.revealEnd + SKEW - t)}` : '' },
    { label: 'Press Visit for your stamp', done: false, now: stage === 3 && revealed, wait: '' },
  ]
  return (
    <div className="tap">
      <ol className="tap-steps" aria-label="Your Taproom round, step by step">
        {steps.map((st, i) => (
          <li key={i} className={st.done ? 'done' : st.now ? 'now' : ''}>
            <span className="dot">{st.done ? '✓' : i + 1}</span>
            <span>{st.label}{st.wait && <em> · {st.wait}</em>}</span>
          </li>
        ))}
      </ol>
      <b>Round #{round.id}</b> · {round.entries.length} {round.entries.length === 1 ? 'player' : 'players'}{houseIn && ' (you + the house gnome 🤖)'} · your pick {seat.pick}
      {!round.settled && !houseIn && t < round.commitEnd - 15 && (
        <div className="invite-box small">
          <b>Invite people:</b> room code <code>{round.id}</code>{' '}
          <button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(roomLink(round.id)).then(() => alert('Invite link copied. Anyone with it can join this round.'))}>Copy invite link</button>{' '}
          <a className="btn ghost small" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Play me in the Wanderhat Taproom on Gno.land (1 GNOT, closest to 2/3 of the average wins the pot): ${roomLink(round.id)}`)}`}>Share on WhatsApp</a>
        </div>
      )}
      {t < round.commitEnd + SKEW && <p className="small">{houseIn ? 'Picks sealed.' : 'Waiting for others to join.'} Reveal opens in <b>{mmss(round.commitEnd + SKEW - t)}</b>.</p>}
      {alone && house && t < round.commitEnd - 15 && (
        <p className="small">Changed your mind, or nobody's coming? <button className="btn small" disabled={b} onClick={bringHouse}>Play the house gnome in this round</button></p>
      )}
      {alone && t >= round.commitEnd && <p className="muted small">Nobody else joined, so this round will be void and your 1 GNOT comes back: settle it when the round ends, then press Collect.</p>}
      {t >= round.commitEnd + SKEW && t < round.revealEnd && (me?.revealed
        ? <p className="small">Revealed ✓. Round ends in <b>{mmss(round.revealEnd + SKEW - t)}</b>.</p>
        : <button className="btn small" disabled={b} onClick={reveal}>Reveal my pick ({mmss(round.revealEnd - t)} left)</button>)}
      {t >= round.revealEnd && t < round.revealEnd + SKEW && !round.settled && <p className="small">Round closing… Settle opens in <b>{mmss(round.revealEnd + SKEW - t)}</b>.</p>}
      {t >= round.revealEnd + SKEW && !round.settled && (houseIn
        ? <p className="small">The house gnome is settling the round… <button className="btn ghost small" disabled={b} onClick={settle}>Settle it myself</button></p>
        : <button className="btn small" disabled={b} onClick={settle}>Settle the round</button>)}
      {round.settled && <RoundResult round={round} me={addr} house={house} />}
      {collectBtn}
      {round.settled && <button className="btn ghost small" onClick={() => { saveSeat(addr, null); setSeat(null) }}>Round over, play again</button>}
    </div>
  )
}

function RoundResult({ round, me, house }: { round: Round; me: string; house: string | null }) {
  const revealed = round.entries.filter((e) => e.revealed)
  if (revealed.length < 2) return <p className="small">Round void: fewer than 2 players revealed. Your 1 GNOT is waiting to be collected.</p>
  const name = (a: string) => (a === me ? 'You' : a === house ? 'The house gnome' : a.slice(0, 8) + '…')
  const won = round.winners?.includes(me)
  return (
    <p className="small">
      Picks: {revealed.map((e) => `${name(e.addr)} ${e.pick}`).join(' · ')}. {won ? <b>You won the pot! Collect it below.</b> : <>{(round.winners ?? []).map(name).join(' & ')} won.</>}
      {' '}{revealed.some((e) => e.addr === me) ? <>Your Taproom stamp is ready: press <b>Visit</b>.</> : 'You did not reveal, so this round does not count for you.'}
    </p>
  )
}
