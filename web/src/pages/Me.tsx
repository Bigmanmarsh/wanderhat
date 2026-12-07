import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWallet } from '../wallet'
import { call } from '../chain/adena'
import { getGnome, getStops, isReady, stitchColor, type Stop } from '../chain/rpc'
import { GUIDES, HEARTH } from '../chain/config'
import TaproomPanel from '../components/Taproom'
import { GnomeImg, Note, Spinner, Tier, useLoad } from '../components/ui'
import LevelUp, { LEVEL_NAMES, useLevelUp } from '../components/LevelUp'

const STITCH = 'gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch'

export default function Me() {
  const w = useWallet()
  const [bump, setBump] = useState(0)
  const [g, gErr] = useLoad(() => (w.addr ? getGnome(w.addr) : Promise.resolve(undefined)), [w.addr, bump])
  const [stops] = useLoad(getStops)
  // Which stops the chain already shows you've done (so only Visit is left).
  const [ready] = useLoad(async () => {
    if (!w.addr || !stops) return {} as Record<string, boolean>
    const pairs = await Promise.all(stops.map(async (s) => [s.key, await isReady(s.checker, w.addr!).catch(() => false)] as const))
    return Object.fromEntries(pairs)
  }, [w.addr, stops, bump])
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error' | 'info'; text: string } | null>(null)
  const [busy, setBusy] = useState('')
  const [jump, closeJump] = useLevelUp(w.addr ?? undefined, g ? g.level : undefined)

  if (!w.addr) {
    return (
      <section className="center card narrow">
        <h1>My gnome</h1>
        {w.installed
          ? <><p>Connect your Adena wallet to see or get your gnome.</p>
            <button className="btn" onClick={w.connect} disabled={w.busy}>{w.busy ? 'Connecting…' : 'Connect Adena'}</button></>
          : <p>You need the Adena wallet first. <Link to="/start">Here's how, step by step.</Link></p>}
        {w.error && <Note kind="error">{w.error}</Note>}
      </section>
    )
  }
  const addr = w.addr

  async function run(label: string, fn: () => Promise<void>, okText: string) {
    setBusy(label); setMsg({ kind: 'info', text: 'Confirm in Adena…' })
    try {
      await fn()
      setMsg({ kind: 'ok', text: okText })
      setBump((b) => b + 1)
    } catch (e) {
      setMsg({ kind: 'error', text: (e as Error).message })
    } finally { setBusy('') }
  }

  const join = () => run('join', () => call(addr, HEARTH, 'Join', [], {
    gas: 30_000_000, landed: async () => !!(await getGnome(addr)),
  }), 'Welcome! Your egg is here. Visit a stop to hatch it.')

  const visit = (s: Stop) => run(s.key, async () => {
    if (!(await isReady(s.checker, addr))) {
      throw new Error(`The chain doesn't show you at ${s.name} yet. ${GUIDES[s.key]?.hint ?? s.how}`)
    }
    await call(addr, s.checker, 'Visit', [], {
      gas: 80_000_000, landed: async () => !!(await getGnome(addr))?.stamps.includes(s.key),
    })
  }, `Stamped at ${s.name}!`)

  const stitch = () => run('stitch', async () => {
    let x = 0, y = 0, c = 0
    for (let i = 0; i < 5; i++) {
      x = Math.floor(Math.random() * 32); y = Math.floor(Math.random() * 32); c = Math.floor(Math.random() * 16)
      if ((await stitchColor(x, y)) !== c) break
    }
    await call(addr, STITCH, 'Place', [String(x), String(y), String(c)], { gas: 30_000_000 })
  }, 'Stitch placed. Now press Visit to get your stamp.')

  const register = () => {
    const raw = window.prompt('Pick your name: 5 to 13 lowercase letters, a to z only (for example: marshall). We add "nym-" in front and 3 random digits at the end, as the chain requires.')
    if (raw === null) return
    const stem = raw.trim().toLowerCase()
    if (!/^[a-z]{5,13}$/.test(stem)) { setMsg({ kind: 'error', text: 'Use 5 to 13 letters, a to z only, no spaces or numbers.' }); return }
    if (/^(gl|g1|gno|atom|atone|photon|cosmos)/.test(stem)) { setMsg({ kind: 'error', text: 'Names cannot start with gl, g1, gno, atom, atone, photon or cosmos. Try another.' }); return }
    const name = `nym-${stem}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`
    run('name', () => call(addr, 'gno.land/r/sys/namereg/v0', 'Register', [name], { gas: 40_000_000 }),
      `You are now ${name}. Press Visit on the usernames stop.`)
  }

  if (g === undefined && !gErr) return <Spinner />

  return (
    <>
      {msg && <Note kind={msg.kind}>{msg.text}</Note>}
      {jump && <LevelUp addr={addr} from={jump.from} to={jump.to} stamps={g ? g.stamps.length : 0} onClose={closeJump} />}
      {gErr && <Note kind="error">Couldn't read the chain: {gErr}</Note>}
      {g === null ? (
        <section className="center card narrow">
          <h1>You don't have a gnome yet</h1>
          <p>It's free. You'll get an egg that hatches at your first stop.</p>
          <button className="btn" onClick={join} disabled={!!busy}>{busy === 'join' ? 'Waiting…' : 'Get my gnome'}</button>
          <p className="muted small">Needs a little test GNOT for the fee. <Link to="/start">Get some.</Link></p>
        </section>
      ) : g && (
        <section className="me">
          <div className="me-art">
            <GnomeImg addr={addr} size={300} bump={bump} />
            <p className="row center-row">
              <Link className="btn ghost small" to={`/g/${addr}`}>Public page</Link>
              <a className="btn ghost small" target="_blank" rel="noreferrer"
                href={`https://x.com/intent/post?text=${encodeURIComponent(`My ${g.tier || 'new'} gnome is wandering through Gno.land 🎩`)}&url=${encodeURIComponent(location.origin + '/g/' + addr)}`}>Share on X</a>
            </p>
          </div>
          <div>
            <h1>{g.hatched ? <>{g.founder && 'Founder '}<Tier t={g.tier} /> gnome</> : 'An egg, waiting to hatch'}</h1>
            <p className="muted">Level {g.level} ({LEVEL_NAMES[Math.min(g.level, 3)]}) · {g.stamps.length} stamps · {g.items.length} items</p>
            <h2>Stops</h2>
            {!stops ? <Spinner /> : (
              <div className="stops">
                {stops.filter((s) => s.active).map((s) => {
                  const done = g.stamps.includes(s.key)
                  const guide = GUIDES[s.key]
                  return (
                    <div key={s.key} className={`stop ${done ? 'done' : ''}`}>
                      <div>
                        <b>{s.name}</b> {done && <span className="check">✓ stamped</span>}
                        <p className="muted small">{guide?.hint ?? s.how}</p>
                      </div>
                      {!done && (
                        <div className="row">
                          {ready?.[s.key] ? <span className="check">Done in the app ✓ now press Visit</span>
                            : guide?.action === 'stitch'
                            ? <button className="btn ghost small" onClick={stitch} disabled={!!busy}>{busy === 'stitch' ? 'Waiting…' : guide.label}</button>
                            : guide?.action === 'taproom'
                            ? <TaproomPanel addr={addr} run={run} busy={busy} />
                            : guide?.action === 'name'
                            ? <button className="btn ghost small" onClick={register} disabled={!!busy}>{busy === 'name' ? 'Waiting…' : guide.label}</button>
                            : guide?.url && <a className="btn ghost small" href={guide.url} target="_blank" rel="noreferrer">{guide.label}</a>}
                          <button className="btn small" onClick={() => visit(s)} disabled={!!busy}>{busy === s.key ? 'Checking…' : 'Visit'}</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  )
}
