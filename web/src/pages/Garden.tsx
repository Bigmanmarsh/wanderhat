import { useState } from 'react'
import { Link } from 'react-router-dom'
import { gardenPage } from '../chain/rpc'
import { Note, Spinner, Tier, useLoad, short } from '../components/ui'

export default function Garden() {
  const [page, setPage] = useState(1)
  const [d, err] = useLoad(() => gardenPage(page), [page])
  return (
    <>
      <h1>The Garden</h1>
      <p className="muted">Every gnome, in the order they joined. Eggs haven't hatched yet.</p>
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
