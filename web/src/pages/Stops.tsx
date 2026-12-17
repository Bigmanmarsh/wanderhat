import { Link } from 'react-router-dom'
import { getStops } from '../chain/rpc'
import { EFFORT, EFFORT_LABEL, GUIDES, effortRank, shotOf, web } from '../chain/config'
import { Note, Spinner, useLoad } from '../components/ui'

export default function Stops() {
  const [stops, err] = useLoad(getStops)
  return (
    <>
      <h1>Stops</h1>
      <p className="muted">Each stop is a real Gno.land app built by someone else. Each has a small checker realm that reads that app's records. Anyone can read the checker's code.</p>
      {err && <Note kind="error">{err}</Note>}
      {!stops ? <Spinner /> : (
        <div className="grid">
          {stops.filter((s) => s.active).sort((a, b) => effortRank(a.key) - effortRank(b.key)).map((s) => (
            <div className="card stop-card" key={s.key}>
              {shotOf(s.key) && <a href={GUIDES[s.key]?.url ?? web(s.app)} target="_blank" rel="noreferrer" title={`Open ${s.name}`}><img className="stop-shot" src={shotOf(s.key)!} alt={`What ${s.name} looks like`} loading="lazy" width={640} height={360} /></a>}
              <span className="pill">{s.category}</span>
              <h3>{s.name}</h3>
              {EFFORT[s.key] && <span className={`pill effort ${EFFORT[s.key]}`}>{EFFORT_LABEL[EFFORT[s.key]]}</span>}
              <p>{GUIDES[s.key]?.hint ?? s.how}</p>
              <p className="muted small">{s.claims} {s.claims === 1 ? 'gnome' : 'gnomes'} stamped here</p>
              <div className="row">
                <a className="btn ghost small" href={GUIDES[s.key]?.url ?? web(s.app)} target="_blank" rel="noreferrer">Open the app</a>
                <a className="btn ghost small" href={web(s.checker) + '$source'} target="_blank" rel="noreferrer">Read the checker</a>
              </div>
            </div>
          ))}
        </div>
      )}
      <p><Link className="btn" to="/me">Go stamp my gnome</Link></p>
    </>
  )
}
