import { Link } from 'react-router-dom'
import { getStats, gardenPage, recentActivity } from '../chain/rpc'
import { useLoad, Spinner } from '../components/ui'

const TIERS = [
  ['Common', '56.5%'], ['Uncommon', '29.7%'], ['Rare', '8.2%'], ['Epic', '4.3%'], ['Legendary', '1.25%'],
]

export default function Home() {
  const [stats] = useLoad(getStats)
  const [garden] = useLoad(() => gardenPage(1))
  const [feed] = useLoad(recentActivity)
  return (
    <>
      <section className="hero">
        <div>
          <h1>Your gnome goes on a crawl through Gno.land.</h1>
          <p className="lead">
            Get a one-of-a-kind gnome. Use real apps on Gno.land and your gnome collects each app's item.
            Every stamp is checked on-chain against the app's own records. Nobody can fake one, not even us.
          </p>
          <div className="row">
            <Link className="btn" to="/me">Get your gnome</Link>
            <Link className="btn ghost" to="/stops">See the stops</Link>
          </div>
        </div>
        <div className="hero-art">
          {garden?.img ? <img src={garden.img} alt="the newest gnomes" /> : <div className="ghost tall" />}
        </div>
      </section>

      <section className="stats">
        {stats ? (
          <>
            <div><b>{stats.gnomes}</b><span>gnomes</span></div>
            <div><b>{stats.hatched}</b><span>hatched</span></div>
            <div><b>{stats.stamps}</b><span>stamps</span></div>
            <div><b>{stats.stops}</b><span>stops</span></div>
            <div><b>{10 - stats.founders}</b><span>Founder spots left</span></div>
          </>
        ) : <Spinner />}
      </section>

      <section className="three">
        <div className="card"><h3>1 · Join</h3><p>Connect Adena and get an egg. It's free, one per wallet.</p></div>
        <div className="card"><h3>2 · Wander</h3><p>Use a real app on the stop list: place a stitch, play a round, claim a name.</p></div>
        <div className="card"><h3>3 · Get stamped</h3><p>Press Visit. A checker reads the app's records on-chain and gives your gnome its item. Your first stamp hatches it.</p></div>
      </section>

      <section className="split">
        <div className="card">
          <h2>Rarity</h2>
          <p>Each gnome is rolled from a sha256 seed at its first stamp: 10 traits, from hats to companions.
            Rare options add points, and points decide the tier. The first 10 gnomes to hatch are Founders.</p>
          <table className="odds"><tbody>
            {TIERS.map(([t, p]) => <tr key={t}><td><span className={`tier tier-${t.toLowerCase()}`}>{t}</span></td><td>{p}</td></tr>)}
          </tbody></table>
        </div>
        <div className="card">
          <h2>Lately at the Hearth</h2>
          {feed === undefined ? <Spinner /> : feed.length === 0 ? <p className="muted">Quiet so far. Be the first.</p> : (
            <ul className="feed">{feed.map((f, i) => <li key={i}>{f}</li>)}</ul>
          )}
        </div>
      </section>
    </>
  )
}
