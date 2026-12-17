import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWallet } from '../wallet'
import { call } from '../chain/adena'
import { getGnome, getPerks, hasClaimedPerk, type Perk } from '../chain/rpc'
import { IS_MAINNET, LEVEL_AT, LEVEL_NAMES, MAX_LEVEL, PERKS_MAX_LEVEL, PERKS_NEW, QUESTS, levelFor, web } from '../chain/config'
import { Note, Spinner, gnotText, short, useLoad, useRunner, Toast } from '../components/ui'

const GATE_CODE = `import quests "${QUESTS}"

func Enter(cur realm) {
\twho := cur.Previous().Address().String()
\tif quests.LevelOf(who) < 5 {
\t\tpanic("level 5 Wanderhat gnomes only")
\t}
\t// ...let them in
}`

export default function Perks() {
  const w = useWallet()
  const me = w.addr
  const [bump, setBump] = useState(0)
  const r = useRunner(() => setBump((b) => b + 1))
  const [perks, err] = useLoad(() => getPerks(), [bump])
  const [g] = useLoad(() => (me ? getGnome(me) : Promise.resolve(null)), [me, bump])
  const [claimed] = useLoad(async () => {
    if (!me || !perks) return {} as Record<string, boolean>
    const out: Record<string, boolean> = {}
    await Promise.all(perks.map(async (p) => { out[p.realm + p.id] = await hasClaimedPerk(me, p).catch(() => false) }))
    return out
  }, [me, perks])
  const lvl = g ? levelFor(g.stamps.length) : 0
  const [f, setF] = useState({ title: '', link: '', level: '2', each: '0.5', total: '2' })

  const claim = (p: Perk) => r.run('claim' + p.id, () => call(me!, p.realm, 'ClaimPerk', [String(p.id)], { gas: 40_000_000 }),
    p.perGnome > 0 ? `Claimed! ${gnotText(p.perGnome)} GNOT is in your wallet.` : 'Claimed. This perk is now on your record.')
  const close = (p: Perk) => r.run('close' + p.id, () => call(me!, p.realm, 'ClosePerk', [String(p.id)], { gas: 40_000_000 }),
    'Perk closed. What was left in it went back to your wallet.')
  const create = () => {
    const each = Math.round(Number(f.each || 0) * 1e6), total = Math.round(Number(f.total || 0) * 1e6)
    if (!f.title.trim()) return r.setMsg({ kind: 'error', text: 'Give the perk a title.' })
    if (each > 0 && total < each) return r.setMsg({ kind: 'error', text: 'Put in at least one reward\'s worth of GNOT.' })
    return r.run('create', () => call(me!, PERKS_NEW, 'CreatePerk', [f.title.trim(), f.link.trim(), f.level, String(each)],
      { gas: 50_000_000, send: each > 0 ? `${total}ugnot` : '' }), 'Your perk is live. Gnomes at that level can claim it now.')
  }

  return (
    <>
      <h1>Gnome perks</h1>
      <p className="muted">Higher-level gnomes get more. A perk is a reward for gnomes at a minimum level: some GNOT each, a link to a members-only place, or both. Levels come from stamps for real use of other teams' apps, checked on chain, so they can't be faked. <b>Anyone can make a perk</b> for their community.</p>
      {me && g && <p className="reward">Your gnome is level <b>{lvl}</b> with {g.stamps.length} stamps. {lvl < MAX_LEVEL && <>{LEVEL_AT[lvl + 1] - g.stamps.length} more to level {lvl + 1}: <Link to="/me">visit stops and do their harder tasks</Link>.</>}</p>}
      <Toast msg={r.msg} onClose={() => r.setMsg(null)} />
      {err && <Note kind="error">{err}</Note>}
      {perks === undefined ? <Spinner /> : perks === null ? (
        <Note>Perks aren't switched on {IS_MAINNET ? 'yet' : 'on testnet'}. They live on Gno.land mainnet.</Note>
      ) : (
        <div className="stops">
          {perks.length === 0 && <p className="muted">No perks yet. Make the first one below.</p>}
          {perks.map((p) => {
            const mine = me === p.owner, got = claimed?.[p.realm + p.id]
            const empty = p.perGnome > 0 && p.pool < p.perGnome
            return (
              <div key={p.realm + p.id} className={`stop ${p.closed ? 'done' : ''}`}>
                <div>
                  <b>{p.title}</b> <span className="pill">level {p.minLevel}+</span>
                  <p className="muted small">
                    {p.perGnome > 0 ? <>{gnotText(p.perGnome)} GNOT to each gnome · {gnotText(p.pool)} GNOT left</> : 'Access perk'}
                    {' · '}{p.claims} claimed · by <Link to={`/g/${p.owner}`}>{short(p.owner)}</Link>
                    {p.link && <> · <a href={p.link} target="_blank" rel="noreferrer nofollow">{p.link.replace(/^https:\/\//, '').slice(0, 40)}</a></>}
                  </p>
                </div>
                <div className="row">
                  {p.closed ? <span className="muted small">closed</span>
                    : !me ? <button className="btn ghost small" onClick={w.connect}>Connect to claim</button>
                    : mine ? <button className="btn ghost small" disabled={!!r.busy} onClick={() => close(p)}>{r.busy === 'close' + p.id ? 'Waiting…' : 'Close & take back the rest'}</button>
                    : got ? <span className="check">✓ claimed</span>
                    : lvl < p.minLevel ? <span className="muted small">needs level {p.minLevel}</span>
                    : empty ? <span className="muted small">GNOT ran out</span>
                    : <button className="btn small" disabled={!!r.busy} onClick={() => claim(p)}>{r.busy === 'claim' + p.id ? 'Waiting…' : p.perGnome > 0 ? `Claim ${gnotText(p.perGnome)} GNOT` : 'Claim'}</button>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {perks !== null && (
        <section className="card" style={{ marginTop: 24 }}>
          <h2 style={{ marginTop: 0 }}>Make a perk</h2>
          {!me ? <button className="btn" onClick={w.connect}>Connect Adena</button> : (
            <div className="form">
              <label>Title <input value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Level 2 bonus from our guild" /></label>
              <label>Link (optional, https://) <input value={f.link} maxLength={200} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="https://discord.gg/…" /></label>
              <label>Minimum level <select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{LEVEL_AT.slice(1, PERKS_MAX_LEVEL + 1).map((n, i) => <option key={i + 1} value={String(i + 1)}>{i + 1}: {LEVEL_NAMES[i + 1]} ({n} stamps)</option>)}</select></label>
              <label>GNOT to each gnome (0 for access only) <input value={f.each} inputMode="decimal" onChange={(e) => setF({ ...f, each: e.target.value })} /></label>
              {Number(f.each) > 0 && <label>GNOT to put in now <input value={f.total} inputMode="decimal" onChange={(e) => setF({ ...f, total: e.target.value })} /></label>}
              <button className="btn" disabled={!!r.busy} onClick={create}>{r.busy === 'create' ? 'Waiting…' : 'Create perk'}</button>
              <p className="muted small">You can close it any time and take back what's left. You can't claim your own perk.</p>
            </div>
          )}
        </section>
      )}

      <section className="card" style={{ marginTop: 24 }}>
        <h2 style={{ marginTop: 0 }}>Gate anything by gnome level</h2>
        <p className="muted small">Any Gno.land app can let in only higher-level gnomes with one line. It reads the public <code>LevelOf</code> (levels 0 to 10), so it needs nothing from us.</p>
        <pre className="code">{GATE_CODE}</pre>
        <p className="muted small">A website or Discord bot can ask the same question over RPC: <code>{`${QUESTS}.LevelOf("<address>")`}</code>. <a href={web(PERKS_NEW)} target="_blank" rel="noreferrer">See perks on gno.land →</a></p>
      </section>
    </>
  )
}
