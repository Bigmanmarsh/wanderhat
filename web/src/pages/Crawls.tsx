import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useWallet } from '../wallet'
import { call } from '../chain/adena'
import { crawlCount, crawlFunnel, crawlHasLink, finishedCrawl, getCrawl, getCrawls, getGnome, getStops, hashInvite, linksSupported, newInviteCode, saveInvite, savedInvite, type Crawl, type Stop } from '../chain/rpc'
import { HEARTH, web } from '../chain/config'
import { Note, Spinner, gnotText, short, useLoad, useRunner, Toast } from '../components/ui'
import { Mosaic, Thumb } from '../components/StopPics'

// Ready-made routes a community can start from. Only stops that are open are used.
const TEMPLATES: { name: string; title: string; keys: string[] | 'all' }[] = [
  { name: 'Gno.land starter', title: 'First steps on Gno.land', keys: ['usernames', 'wugnot', 'hearthstitch'] },
  { name: 'Tavern night', title: 'A night at the Gnome Tavern', keys: ['taproom', 'undercroft', 'seerhall', 'liarsdice', 'brinewar'] },
  { name: 'Full tour', title: 'The full Wanderhat tour', keys: 'all' },
]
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
              <Mosaic keys={c.stops} />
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
  const [params] = useSearchParams()
  const invite = params.get('invite')
  const [hasLink] = useLoad(() => crawlHasLink(id), [id, bump])
  const [links] = useLoad(linksSupported)
  const [myCode, setMyCode] = useState(() => savedInvite(id))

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
  const inviteLink = owner && myCode && hasLink ? `${location.origin}/crawls/${c.id}?invite=${myCode}` : null
  const share = inviteLink ?? `${location.origin}/crawls/${c.id}`
  const byLink = !allowed && !!invite && !!hasLink

  const join = () => me && r.run('join', () => call(me, HEARTH, byLink ? 'JoinCrawlWithCode' : 'JoinCrawl', byLink ? [c.id, invite!] : [c.id], {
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
  const newLink = () => r.run('link', async () => {
    const code = newInviteCode()
    await call(me!, HEARTH, 'SetInviteCode', [c.id, await hashInvite(code)], { gas: 40_000_000 })
    saveInvite(c.id, code); setMyCode(code)
  }, 'New invite link ready. The old link no longer works. Copy it below and share it.')
  const claim = () => r.run('claim', () => call(me!, HEARTH, 'ClaimReward', [], { gas: 30_000_000 }), 'Collected. The GNOT is in your wallet.')

  return (
    <>
      <p><Link to="/crawls">← All crawls</Link></p>
      <Toast msg={r.msg} onClose={() => r.setMsg(null)} />
      <section className="me">
        <div className="card">
          <span className="pill">Crawl #{c.id}{c.private ? ' · private' : ''}</span>
          <h1 style={{ margin: '6px 0' }}>{c.title}</h1>
          <p className="muted small">Made by <Link to={`/g/${c.owner}`}>{short(c.owner)}</Link> · {c.joined} joined · {c.finishers.length} finished</p>
          {rewardOn(c)
            ? <p className="reward">Reward: {gnotText(c.perFinish)} GNOT to each finisher · {gnotText(c.pool)} GNOT left</p>
            : <p className="muted small">No GNOT reward on this crawl{c.pool > 0 ? ' right now' : ''}.</p>}
          {!me ? <button className="btn" onClick={w.connect}>Connect Adena to join</button>
            : !allowed && !byLink ? <Note kind="error">{invite ? 'This invite link is not valid any more. Ask the crawl owner for a new one.' : 'This is a private crawl. Only invited gnomes can join.'}</Note>
            : done ? <p className="check big">✓ You finished this crawl</p>
            : joined ? <p className="check">On your route · {have} of {c.stops.length} stamps</p>
            : <>
                <button className="btn" onClick={join} disabled={!!r.busy}>{r.busy === 'join' ? 'Waiting…' : byLink ? 'Join with my invite' : 'Join this crawl'}</button>
                {byLink && <p className="muted small">You were invited to this private crawl.</p>}
                {g === null && <p className="muted small">No gnome yet? Joining gives you a free egg too.</p>}
                {rewardOn(c) && have === c.stops.length && <p className="muted small">You already hold every stamp on this route, so joining marks it finished but pays no reward (rewards are for stamps earned after joining).</p>}
                {rewardOn(c) && have > 0 && have < c.stops.length && <p className="muted small">Join before your next stamp: the reward pays once you earn at least one more route stamp after joining.</p>}
              </>}
          {g && g.claimable > 0 && (
            <p><button className="btn ghost small" onClick={claim} disabled={!!r.busy}>Collect {gnotText(g.claimable)} GNOT reward</button></p>
          )}
          <p className="row">
            <button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(share).then(() => r.setMsg({ kind: 'ok', text: inviteLink ? 'Invite link copied. Anyone with it can join, so share it only with your group.' : 'Link copied. Send it to your friends.' }))}>{inviteLink ? 'Copy invite link' : 'Copy link'}</button>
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
                  <div className="stop-main"><Thumb k={k} /><div>
                  <b>{s?.name ?? k}</b> {got && <span className="check">✓ stamped</span>}
                  {s && <p className="muted small">{s.how}</p>}
                  </div></div>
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
              {c.private && <p className="small muted">{hasLink ? 'Joined by link or invited' : 'Invited'}: {c.invitees.length ? c.invitees.map(short).join(', ') : 'nobody yet'}</p>}
              {c.private && links && hasLink !== undefined && (
                <div className="small">
                  {inviteLink
                    ? <p>Invite link: <code className="addr">{inviteLink}</code></p>
                    : hasLink && <p className="muted">This browser doesn't have the invite link. Make a new one to share it (the old one stops working).</p>}
                  {<button className="btn ghost small" onClick={newLink} disabled={!!r.busy}>{hasLink ? 'Make a new invite link' : 'Add an invite link'}</button>}
                </div>
              )}
            </div>
          )}
          {c.joined > 0 && <><h2>How people are doing</h2><Funnel crawl={c} names={(k) => stopOf(k)?.name ?? k} owner={owner} /></>}
          {!c.private && <PassBox id={c.id} />}
          {c.finishers.length > 0 && <>
            <h2>Finished</h2>
            <p className="small">{c.finishers.slice(0, 50).map((a, i) => <span key={a}>{i > 0 && ' · '}<Link to={`/g/${a}`}>{short(a)}</Link></span>)}</p>
          </>}
        </div>
      </section>
    </>
  )
}

// ---------------- host tools ----------------

/** Where people drop off: of the gnomes who joined, how many hold each route stamp. */
function Funnel({ crawl, names, owner }: { crawl: Crawl; names: (k: string) => string; owner: boolean }) {
  const [f, err] = useLoad(() => crawlFunnel(crawl.id, crawl.stops), [crawl.id, crawl.joined, crawl.finishers.length])
  if (err) return null
  if (!f) return <p className="muted small">Loading your crawl's numbers…</p>
  const pct = (n: number) => (f.joined ? Math.round((n / f.joined) * 100) : 0)
  const worst = f.joined ? f.perStop.indexOf(Math.min(...f.perStop)) : -1
  return (
    <div className="funnel">
      <p className="small"><b>{f.joined}</b> joined · <b>{crawl.finishers.length}</b> finished{f.joined ? ` (${pct(crawl.finishers.length)}%)` : ''}</p>
      {f.joined > 0 && <>
        {crawl.stops.map((k, i) => (
          <div key={k} className="funnel-row small">
            <span className="funnel-name">{i + 1}. {names(k)}</span>
            <span className="funnel-bar"><span style={{ width: `${pct(f.perStop[i])}%` }} /></span>
            <span className="funnel-n">{f.perStop[i]} ({pct(f.perStop[i])}%)</span>
          </div>
        ))}
        {owner && worst >= 0 && f.perStop[worst] < f.joined && <p className="muted small">Most people get stuck at <b>{names(crawl.stops[worst])}</b>. A tip about it in your group chat may help.</p>}
      </>}
      <p className="muted small">Counted live from the chain: route stamps held by gnomes on this crawl.</p>
    </div>
  )
}

/** Any Gno app can use "finished this crawl" as a pass: for a role, an allowlist or a beta. */
function PassBox({ id }: { id: string }) {
  const [addr, setAddr] = useState('')
  const [res, setRes] = useState<string | null>(null)
  const check = async () => {
    const a = addr.trim()
    if (!/^g1[0-9a-z]{38}$/.test(a)) return setRes('Enter a full g1… address.')
    setRes('Checking…')
    const ok = await finishedCrawl(a, id).catch(() => null)
    setRes(ok === null ? 'Could not reach the chain. Try again.' : ok ? '✓ Finished this crawl.' : '✗ Has not finished this crawl yet.')
  }
  const code = `import hearth "${HEARTH}"\n\nfunc Enter(cur realm) {\n\twho := cur.Previous().Address()\n\tif !hearth.FinishedCrawl(who.String(), "${id}") {\n\t\tpanic("finish Wanderhat crawl #${id} first")\n\t}\n\t// ...let them in\n}`
  return (
    <details className="card pass" style={{ marginTop: 20 }}>
      <summary><b>Use this crawl as a pass</b> <span className="muted small">for an allowlist, a Discord role or a beta</span></summary>
      <p className="small">Finishing this crawl is recorded on chain, so other apps can trust it without asking us. A Gno realm checks it like this (a bot can read the same function over RPC):</p>
      <pre className="code small">{code}</pre>
      <p className="small">Or check a wallet here:</p>
      <div className="row">
        <input className="inp" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="g1…" size={30} />
        <button className="btn ghost small" onClick={check}>Check</button>
      </div>
      {res && <p className="small">{res}</p>}
    </details>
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
  const [links] = useLoad(linksSupported)
  const [mode, setMode] = useState<'link' | 'list'>('link')
  const useLink = priv && !!links && mode === 'link'

  const toggle = (k: string) => setPick((p) => p.includes(k) ? p.filter((x) => x !== k) : [...p, k])
  const make = () => {
    const me = w.addr!
    const t = title.trim()
    const invList = inv.split(/[\s,]+/).filter(Boolean)
    if (!t) return r.setMsg({ kind: 'error', text: 'Give your crawl a name.' })
    if (pick.length === 0) return r.setMsg({ kind: 'error', text: 'Pick at least one stop.' })
    if (priv && !useLink && invList.some((a) => !/^g1[0-9a-z]{38}$/.test(a))) return r.setMsg({ kind: 'error', text: 'Each invitee must be a full g1… address.' })
    return r.run('make', async () => {
      const before = await crawlCount()
      const code = useLink ? newInviteCode() : ''
      const args = useLink ? [t, pick.join(','), await hashInvite(code)] : [t, pick.join(','), String(priv), invList.join(',')]
      await call(me, HEARTH, useLink ? 'CreateCrawlWithLink' : 'CreateCrawl', args, {
        gas: 60_000_000, landed: async () => (await crawlCount()) > before,
      })
      // The list is newest first, so our new crawl is the first one we own.
      const mine = (await getCrawls()).find((c) => c.owner === me)
      if (mine && code) saveInvite(mine.id, code)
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
      <Toast msg={r.msg} onClose={() => r.setMsg(null)} />
      <label className="fld">Name
        <input className="inp" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. First week on Gno.land" />
      </label>
      {stops && (
        <div className="fld">
          <p className="small muted">Start from a template, or pick stops yourself:</p>
          <div className="row">
            {TEMPLATES.map((tp) => {
              const open = stops.filter((s) => s.active).map((s) => s.key)
              const keys = tp.keys === 'all' ? open : tp.keys.filter((k) => open.includes(k))
              if (keys.length < 2) return null
              return <button key={tp.name} type="button" className="btn ghost small" onClick={() => { setPick(keys); if (!title.trim()) setTitle(tp.title) }}>{tp.name} ({keys.length} stops)</button>
            })}
          </div>
        </div>
      )}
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
      {priv && links && (
        <div className="fld">
          <label className="row small"><input type="radio" checked={mode === 'link'} onChange={() => setMode('link')} /> Anyone with my invite link (easiest: share it on WhatsApp or X)</label>
          <label className="row small"><input type="radio" checked={mode === 'list'} onChange={() => setMode('list')} /> Only these wallet addresses</label>
        </div>
      )}
      {priv && !useLink && <label className="fld">Invite these wallets (g1… addresses, comma or space between)
        <textarea className="inp" rows={3} value={inv} onChange={(e) => setInv(e.target.value)} />
      </label>}
      <button className="btn" onClick={make} disabled={!!r.busy}>{r.busy ? 'Waiting…' : 'Create crawl'}</button>
      <p className="muted small">You can run up to 5 crawls. Anyone can read who made a crawl on the chain.</p>
    </section>
  )
}
