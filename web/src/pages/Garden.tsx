import { useState } from 'react'
import { Link } from 'react-router-dom'
import { gardenPage, leaderboard } from '../chain/rpc'
import { useWallet } from '../wallet'
import { Note, Spinner, Tier, useLoad, short } from '../components/ui'
import { LEVEL_AT, LEVEL_NAMES, MAX_LEVEL } from '../chain/config'


function Leaderboard() {
  const w = useWallet()
  const [rows, err] = useLoad(() => leaderboard(), [])
  const mine = rows?.find((r) => r.addr === w.addr)
  return (
    <section className="card leaderboard">
      <h2 style={{ marginTop: 0 }}>Leaderboard</h2>
      <p className="muted small">Ranked by stamps, read live from the chain. Every stamp is a real use of another team's app, checked by a checker realm, so the board can't be padded. Ties go to whoever joined first. Our own deployer wallet is left out.</p>
      {err && <Note kind="error">{err}</Note>}
      {!rows ? <Spinner /> : rows.length === 0 ? <p className="muted">No hatched gnomes yet. <Link to="/me">Be the first.</Link></p> : (
        <>
          {mine && <p className="reward">Your gnome is <b>#{mine.rank}</b> of {rows.length}. {mine.level < MAX_LEVEL && <>{LEVEL_AT[mine.level + 1] - mine.stamps} more {LEVEL_AT[mine.level + 1] - mine.stamps === 1 ? 'stamp' : 'stamps'} to level {mine.level + 1}. <Link to="/perks">See the perks</Link></>}</p>}
          <table className="board">
            <thead><tr><th>#</th><th>Gnome</th><th>Level</th><th>Stamps</th></tr></thead>
            <tbody>
              {rows.slice(0, 25).map((r) => (
                <tr key={r.addr} className={r.addr === w.addr ? 'me-row' : ''}>
                  <td>{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</td>
                  <td><Link to={`/g/${r.addr}`}>{short(r.addr)}</Link> <Tier t={r.tier} /></td>
                  <td>{r.level} <span className="muted small">{LEVEL_NAMES[r.level]}</span></td>
                  <td>{r.stamps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}

export default function Garden() {
  const [page, setPage] = useState(1)
  const [d, err] = useLoad(() => gardenPage(page), [page])
  return (
    <>
      <h1>The Garden</h1>
      <Leaderboard />
      <h2>Every gnome</h2>
      <p className="muted">In the order they joined. Eggs haven't hatched yet.</p>
      {err && <Note kind="error">{err}</Note>}
      {!d ? <Spinner /> : (
        <>
          {d.img && <img className="garden" src={d.img} alt="garden of gnomes" style={{ maxWidth: Math.min(8, Math.max(1, d.rows.length)) * 130 }} />}
          <ol className="list">
            {d.rows.map((r) => (
              <li key={r.addr}><Link to={`/g/${r.addr}`}>#{r.n} {short(r.addr)}</Link> {r.tier === 'egg' ? <span className="muted">egg</span> : <Tier t={r.tier} />} <span className="muted">{r.stamps} {r.stamps === 1 ? "stamp" : "stamps"}</span></li>
            ))}
          </ol>
          <div className="row">
            {page > 1 && <button className="btn ghost small" onClick={() => setPage(page - 1)}>Previous</button>}
            {d.more && <button className="btn ghost small" onClick={() => setPage(page + 1)}>Next</button>}
          </div>
        </>
      )}
    </>
  )
}
