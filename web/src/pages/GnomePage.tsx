import { useParams, Link } from 'react-router-dom'
import { getGnome } from '../chain/rpc'
import { HEARTH, web } from '../chain/config'
import { GnomeImg, Note, Spinner, Tier, useLoad, short } from '../components/ui'

export default function GnomePage() {
  const { addr = '' } = useParams()
  const [g, err] = useLoad(() => getGnome(addr), [addr])
  if (err) return <Note kind="error">{err}</Note>
  if (g === undefined) return <Spinner />
  if (g === null) return <section className="card narrow center"><h1>No gnome here</h1><p>{short(addr)} hasn't joined yet. <Link to="/me">Get your own.</Link></p></section>
  return (
    <section className="me">
      <div className="me-art"><GnomeImg addr={addr} size={300} /></div>
      <div>
        <h1>{g.hatched ? <>{g.founder && 'Founder '}<Tier t={g.tier} /> gnome</> : 'An unhatched egg'}</h1>
        <p className="muted">Owner {short(addr)} · level {g.level} · {g.stamps.length} stamps</p>
        {g.hatched && <p className="small muted">Seed <code>{g.seed.slice(0, 16)}…</code> (rolled on-chain at its first stamp)</p>}
        <p><a href={web(HEARTH) + ':gnome/' + addr} target="_blank" rel="noreferrer">See it on gno.land →</a></p>
        <Link className="btn" to="/me">Get your own gnome</Link>
      </div>
    </section>
  )
}
