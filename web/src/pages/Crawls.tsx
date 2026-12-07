import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useWallet } from '../wallet'
import { call } from '../chain/adena'
import { crawlCount, getCrawl, getCrawls, getGnome, getStops, type Crawl, type Stop } from '../chain/rpc'
import { HEARTH, web } from '../chain/config'
import { Note, Spinner, gnotText, short, useLoad, useRunner } from '../components/ui'

const rewardOn = (c: Crawl) => c.perFinish > 0 && c.pool >= c.perFinish
const canSee = (c: Crawl, me: string | null) => !c.hidden && (!c.private || c.owner === me || (!!me && c.invitees.includes(me)))

// ---------------- list ----------------

export function CrawlList() {
  const w = useWallet()
  const [crawls, err] = useLoad(getCrawls)
  const [stops] = useLoad(getStops)
  const name = (k: string) => stops?.find((s) => s.key === k)?.name ?? k
  const shown = crawls?.filter((c) => canSee(c, w.addr)) ?? []
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>Crawls</h1>
        <Link className="btn" to="/crawls/new">Make a crawl</Link>
      </div>
      <p className="lead">A crawl is a route through several stops. Walk every stop on the route to finish it. Some crawls pay GNOT to everyone who finishes.</p>
      <p className="muted small">Make one for your friends, your class or your community: pick the stops, put a reward on it if you like, and share the link.</p>
      {err && <Note kind="error">{err}</Note>}
      {!crawls ? <Spinner /> : shown.length === 0 ? (
        <section className="card center">
          <h2>No crawls yet</h2>
          <p>Be the first: make a route and share it.</p>
          <Link className="btn" to="/crawls/new">Make a crawl</Link>
        </section>
      ) : (
        <div className="grid">
          {shown.map((c) => (
            <Link key={c.id} to={`/crawls/${c.id}`} className="card crawl-card">
              <span className="pill">Crawl #{c.id}{c.private ? ' · private' : ''}</span>
              <h3>{c.title}</h3>
              <p className="muted small">{c.stops.map(name).join(' → ')}</p>
              <p className="small">{c.joined} joined · {c.finishers.length} finished</p>
              {rewardOn(c) && <p className="reward">{gnotText(c.perFinish)} GNOT each · {gnotText(c.pool)} left</p>}
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

// ---------------- one crawl ----------------

export function CrawlView() {
  const { id = '' } = useParams()
  const w = useWallet()
  const [bump, setBump] = useState(0)
  const r = useRunner(() => setBump((b) => b + 1))
  const [c, err] = useLoad(() => getCrawl(id), [id, bump])
  const [stops] = useLoad(getStops)
  const [g] = useLoad(() => (w.addr ? getGnome(w.addr) : Promise.resolve(null)), [w.addr, bump])
  const [fund, setFund] = useState({ total: '5', each: '1' })

  if (err) return <Note kind="error">{err}</Note>
  if (c === undefined) return <Spinner />
  if (c === null) return <section className="card narrow center"><h1>No such crawl</h1><Link to="/crawls">See all crawls</Link></section>
  if (c.hidden) return <section className="card narrow center"><h1>Hidden crawl</h1><p>A curator hid this crawl.</p><Link to="/crawls">See all crawls</Link></section>

  const me = w.addr
  const stopOf = (k: string): Stop | undefined => stops?.find((s) => s.key === k)
  const joined = !!g?.crawls.includes(c.id)
  const done = !!me && c.finishers.includes(me)
  const have = c.stops.filter((k) => g?.stamps.includes(k)).length
  const owner = me === c.owner
  const allowed = !c.private || owner || (!!me && c.invitees.includes(me))
  const share = `${location.origin}/crawls/${c.id}`

  const join = () => me && r.run('join', () => call(me, HEARTH, 'JoinCrawl', [c.id], {
    gas: 60_000_000, landed: async () => !!(await getGnome(me))?.crawls.includes(c.id),
  }), have === c.stops.length
    ? 'Joined. You already had every stamp, so it is marked finished (rewards only go to stamps earned after joining).'
    : 'Joined! Now walk the stops on the route. Go to My gnome to stamp them.')

  const doFund = () => {
    const total = Math.round(Number(fund.total) * 1e6), each = Math.round(Number(fund.each) * 1e6)
    if (!(total > 0) || !(each > 0) || each > total + c.pool) return r.setMsg({ kind: 'error', text: 'Enter a total above 0, and a per-finisher amount the pool can cover.' })
    return r.run('fund', () => call(me!, HEARTH, 'FundCrawl', [c.id, String(each)], { gas: 40_000_000, send: `${total}ugnot` }),
      `Added ${gnotText(total)} GNOT. Each finisher gets ${gnotText(each)} GNOT while it lasts.`)
  }
  const closeRewards = () => r.run('close', () => call(me!, HEARTH, 'CloseRewards', [c.id], { gas: 40_000_000 }),
    'Rewards closed. What was left is waiting for you: press "Collect" on My gnome or here.')
  const claim = () => r.run('claim', () => call(me!, HEARTH, 'ClaimReward', [], { gas: 30_000_000 }), 'Collected. The GNOT is in your wallet.')

  return (
    <>
      <p><Link to="/crawls">← All crawls</Link></p>
      {r.msg && <Note kind={r.msg.kind}>{r.msg.text}</Note>}
      <section className="me">
        <div className="card">
          <span className="pill">Crawl #{c.id}{c.private ? ' · private' : ''}</span>
          <h1 style={{ margin: '6px 0' }}>{c.title}</h1>
          <p className="muted small">Made by <Link to={`/g/${c.owner}`}>{short(c.owner)}</Link> · {c.joined} joined · {c.finishers.length} finished</p>
          {rewardOn(c)
            ? <p className="reward">Reward: {gnotText(c.perFinish)} GNOT to each finisher · {gnotText(c.pool)} GNOT left</p>
            : <p className="muted small">No GNOT reward on this crawl{c.pool > 0 ? ' right now' : ''}.</p>}
          {!me ? <button className="btn" onClick={w.connect}>Connect Adena to join</button>
            : !allowed ? <Note kind="error">This is a private crawl. Only invited gnomes can join.</Note>
            : done ? <p className="check big">✓ You finished this crawl</p>
            : joined ? <p className="check">On your route · {have} of {c.stops.length} stamps</p>
            : <>
                <button className="btn" onClick={join} disabled={!!r.busy}>{r.busy === 'join' ? 'Waiting…' : 'Join this crawl'}</button>
                {g === null && <p className="muted small">No gnome yet? Joining gives you a free egg too.</p>}
              </>}
          {g && g.claimable > 0 && (
            <p><button className="btn ghost small" onClick={claim} disabled={!!r.busy}>Collect {gnotText(g.claimable)} GNOT reward</button></p>
          )}
          <p className="row">
            <button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(share).then(() => r.setMsg({ kind: 'ok', text: 'Link copied. Send it to your friends.' }))}>Copy link</button>
            <a className="btn ghost small" target="_blank" rel="noreferrer"
              href={`https://x.com/intent/post?text=${encodeURIComponent(`Walk my Wanderhat crawl "${c.title}" through ${c.stops.length} Gno.land apps 🎩`)}&url=${encodeURIComponent(share)}`}>Share on X</a>
            <a className="btn ghost small" href={web(HEARTH) + ':crawl/' + c.id} target="_blank" rel="noreferrer">On gno.land</a>
          </p>
        </div>
        <div>
          <h2>Route</h2>
          <ol className="route">
            {c.stops.map((k) => {
              const s = stopOf(k), got = !!g?.stamps.includes(k)
              return (
                <li key={k} className={got ? 'got' : ''}>
                  <b>{s?.name ?? k}</b> {got && <span className="check">✓ stamped</span>}
                  {s && <p className="muted small">{s.how}</p>}
                </li>
              )
            })}
          </ol>
          {joined && !done && <Link className="btn" to="/me">Go stamp the next stop</Link>}
          {owner && (
            <div className="card" style={{ marginTop: 20 }}>
              <h3>You run this crawl</h3>
              <p className="small muted">Put GNOT on it so finishers get paid. Only people who earn a route stamp after joining are paid, so nobody can farm it with old stamps.</p>
              <div className="row">
                <label className="small">Add GNOT <input className="inp" value={fund.total} onChange={(e) => setFund({ ...fund, total: e.target.value })} size={5} inputMode="decimal" /></label>
                <label className="small">Each finisher gets <input className="inp" value={fund.each} onChange={(e) => setFund({ ...fund, each: e.target.value })} size={5} inputMode="decimal" /></label>
                <button className="btn small" onClick={doFund} disabled={!!r.busy}>{r.busy === 'fund' ? 'Waiting…' : 'Add reward'}</button>
              </div>
              {c.pool > 0 && <p><button className="btn ghost small" onClick={closeRewards} disabled={!!r.busy}>Stop rewards and take back {gnotText(c.pool)} GNOT</button></p>}
              {c.private && <p className="small muted">Invited: {c.invitees.length ? c.invitees.map(short).join(', ') : 'nobody yet'}</p>}
            </div>
          )}
          {c.finishers.length > 0 && <>
            <h2>Finished</h2>
            <p className="small">{c.finishers.slice(0, 50).map((a, i) => <span key={a}>{i > 0 && ' · '}<Link to={`/g/${a}`}>{short(a)}</Link></span>)}</p>
          </>}
        </div>
      </section>
    </>
  )
}

// ---------------- make one ----------------

export function CrawlNew() {
  const w = useWallet()
  const nav = useNavigate()
  const r = useRunner()
  const [stops] = useLoad(getStops)
  const [title, setTitle] = useState('')
  const [pick, setPick] = useState<string[]>([])
  const [priv, setPriv] = useState(false)
  const [inv, setInv] = useState('')

  const toggle = (k: string) => setPick((p) => p.includes(k) ? p.filter((x) => x !== k) : [...p, k])
  const make = () => {
    const me = w.addr!
    const t = title.trim()
    const invList = inv.split(/[\s,]+/).filter(Boolean)
    if (!t) return r.setMsg({ kind: 'error', text: 'Give your crawl a name.' })
    if (pick.length === 0) return r.setMsg({ kind: 'error', text: 'Pick at least one stop.' })
    if (priv && invList.some((a) => !/^g1[0-9a-z]{38}$/.test(a))) return r.setMsg({ kind: 'error', text: 'Each invitee must be a full g1… address.' })
    return r.run('make', async () => {
      const before = await crawlCount()
      await call(me, HEARTH, 'CreateCrawl', [t, pick.join(','), String(priv), invList.join(',')], {
        gas: 60_000_000, landed: async () => (await crawlCount()) > before,
      })
      // The list is newest first, so our new crawl is the first one we own.
      const mine = (await getCrawls()).find((c) => c.owner === me)
      nav(mine ? `/crawls/${mine.id}` : '/crawls')
    }, '')
  }

  if (!w.addr) return (
    <section className="card narrow center"><h1>Make a crawl</h1><p>Connect your wallet first.</p>
      <button className="btn" onClick={w.connect} disabled={w.busy}>Connect Adena</button></section>
  )
  return (
    <section className="card narrow">
      <h1>Make a crawl</h1>
      <p className="muted">A route through stops for your friends, students or community. It costs only a small fee. You can add a GNOT reward after.</p>
      {r.msg && <Note kind={r.msg.kind}>{r.msg.text}</Note>}
      <label className="fld">Name
        <input className="inp" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. First week on Gno.land" />
      </label>
      <p className="fld">Stops on the route (in this order)</p>
      {!stops ? <Spinner /> : (
        <div className="picks">
          {stops.filter((s) => s.active).map((s) => {
            const n = pick.indexOf(s.key)
            return (
              <button key={s.key} type="button" className={`pick ${n >= 0 ? 'on' : ''}`} onClick={() => toggle(s.key)}>
                {n >= 0 && <span className="pick-n">{n + 1}</span>}{s.name}
              </button>
            )
          })}
        </div>
      )}
      <label className="fld row"><input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} /> Private: only people I invite can join</label>
      {priv && <label className="fld">Invite these wallets (g1… addresses, comma or space between)
        <textarea className="inp" rows={3} value={inv} onChange={(e) => setInv(e.target.value)} />
      </label>}
      <button className="btn" onClick={make} disabled={!!r.busy}>{r.busy ? 'Waiting…' : 'Create crawl'}</button>
      <p className="muted small">You can run up to 5 crawls. Anyone can read who made a crawl on the chain.</p>
    </section>
  )
}
