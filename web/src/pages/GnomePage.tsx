import { useParams, Link } from 'react-router-dom'
import { getGnome, nftOf } from '../chain/rpc'
import { HEARTH, NFT, web } from '../chain/config'
import { GnomeImg, Note, Spinner, Tier, useLoad, short } from '../components/ui'
import LevelUp, { useLevelUp } from '../components/LevelUp'
import { levelFor } from '../chain/config'

export default function GnomePage() {
  const { addr = '' } = useParams()
  const [g, err] = useLoad(() => getGnome(addr), [addr])
  const [nft] = useLoad(() => nftOf(addr), [addr])
  const [demo, closeDemo] = useLevelUp(undefined, undefined) // ?levelup=N preview only
  if (err) return <Note kind="error">{err}</Note>
  if (g === undefined) return <Spinner />
  if (g === null) return <section className="card narrow center">{demo && <LevelUp addr={addr} from={demo.from} to={demo.to} stamps={0} onClose={closeDemo} />}<h1>No gnome here</h1><p>{short(addr)} hasn't joined yet. <Link to="/me">Get your own.</Link></p></section>
  return (
    <section className="me">
      {demo && <LevelUp addr={addr} from={demo.from} to={demo.to} stamps={g.stamps.length} onClose={closeDemo} />}
      <div className="me-art"><GnomeImg addr={addr} size={300} /></div>
      <div>
        <h1>{g.hatched ? <>{g.founder && 'Founder '}<Tier t={g.tier} /> gnome</> : 'An unhatched egg'}</h1>
        <p className="muted">Owner {short(addr)} · level {levelFor(g.stamps.length)} · {g.stamps.length} {g.stamps.length === 1 ? "stamp" : "stamps"}</p>
        {g.hatched && <p className="small muted">Seed <code>{g.seed.slice(0, 16)}…</code> (rolled on-chain at its first stamp)</p>}
        {g.stamps.length > 0 && <p className="small">Stamps: {g.stamps.join(' · ')}</p>}
        {nft && <p className="small">Soulbound NFT <b>#{nft}</b> <a href={web(NFT)} target="_blank" rel="noreferrer">(on gno.land)</a></p>}
        <p><a href={web(HEARTH) + ':gnome/' + addr} target="_blank" rel="noreferrer">See it on gno.land →</a></p>
        <Link className="btn" to="/me">Get your own gnome</Link>
      </div>
    </section>
  )
}
