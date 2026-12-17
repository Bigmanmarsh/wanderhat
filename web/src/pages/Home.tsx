import { Link } from 'react-router-dom'
import { getCrawl, getStats, gardenPage, recentActivity } from '../chain/rpc'
import { useLoad, Spinner, gnotText } from '../components/ui'
import { IS_MAINNET } from '../chain/config'
import { useWallet } from '../wallet'
import { Mosaic } from '../components/StopPics'
import { Egg } from './Tour'

const TIERS = [
  ['Common', '56.5%'], ['Uncommon', '29.7%'], ['Rare', '8.2%'], ['Epic', '4.3%'], ['Legendary', '1.25%'],
]
/** The crawl the homepage sells. */
const MAIN_CRAWL = '1'

export default function Home() {
  const w = useWallet()
  const [stats] = useLoad(getStats)
  const [garden] = useLoad(() => gardenPage(1))
  const [feed] = useLoad(recentActivity)
  const [crawl] = useLoad(() => getCrawl(MAIN_CRAWL))
  const n = crawl?.stops.length ?? 4
  const prize = crawl && crawl.perFinish > 0 ? gnotText(crawl.perFinish) : '2'
  const left = crawl && crawl.perFinish > 0 ? Math.floor(crawl.pool / crawl.perFinish) : null
  return (
    <>
      <section className="hero">
        <div>
          <h1>{crawl && crawl.perFinish > 0 ? <>Get a free gnome. Visit {n} apps. Win {prize} GNOT.</> : <>Get a free gnome. Visit {n} apps. Collect them all.</>}</h1>
          <p className="lead">
            Wanderhat turns Gno.land into a pub crawl. Every app you use stamps your gnome. It hatches, levels up,
            and finishing a funded crawl pays you {IS_MAINNET ? 'real' : 'test'} GNOT.
          </p>
          {crawl && left !== null && left > 0 && (
            <Link to={`/crawls/${MAIN_CRAWL}`} className="prize">
              <b>{gnotText(crawl.pool)} GNOT</b> prize pool · <b>{left}</b> prizes left on “{crawl.title}”
            </Link>
          )}
          <div className="row">
            {w.installed ? <Link className="btn" to="/me">Get my free gnome</Link> : <Link className="btn" to="/start">Start here: 3 quick steps</Link>}
            <Link className="btn ghost" to="/tour">Take a peek, no wallet needed</Link>
          </div>
          <p className="muted small">{IS_MAINNET
            ? 'Your egg is free; mainnet fees are tiny but paid in real GNOT. Want to practise first? Switch to testnet at the bottom of the page.'
            : 'Free to start: a brand-new wallet gets 5 test GNOT from us for its first fees.'}</p>
        </div>
        <div className="hero-art">
          {garden?.img ? <img src={garden.img} alt="the newest gnomes" /> : <div className="ghost tall" />}
        </div>
      </section>

      <section className="three">
        <div className="card pic-card"><div className="pic egg-pic"><Egg cracking={false} /></div><h3>1 · Get an egg</h3><p>Connect the Adena wallet and press one button. Your egg is free.</p></div>
        <div className="card pic-card"><div className="pic"><Mosaic keys={IS_MAINNET ? ['usernames', 'seerhall', 'someday', 'coblyn'] : ['hearthstitch', 'usernames', 'taproom', 'seerhall']} /></div><h3>2 · Visit apps</h3><p>{IS_MAINNET ? 'Claim a name, forecast a question, seal a time capsule.' : 'Place a stitch, claim a name, play a round.'} One click each, and every app stamps your gnome.</p></div>
        <div className="card pic-card"><div className="pic gnome-pic"><img src="/sample-gnome.svg" alt="a hatched gnome" loading="lazy" /></div><h3>3 · Hatch and win</h3><p>Your first stamp hatches a one-of-a-kind gnome. Finish the crawl and collect your GNOT.</p></div>
      </section>

      <section className="stats">
        {stats ? (
          <>
            <div><b>{stats.gnomes}</b><span>gnomes</span></div>
            <div><b>{stats.stamps}</b><span>stamps earned</span></div>
            <div><b>{stats.stops}</b><span>apps to visit</span></div>
            <div><b>{10 - stats.founders}</b><span>Founder spots left</span></div>
          </>
        ) : <Spinner />}
      </section>

      <section className="split">
        <div className="card">
          <h2>Lately at the Hearth</h2>
          {feed === undefined ? <Spinner /> : feed.length === 0 ? <p className="muted">Quiet so far. Be the first.</p> : (
            <ul className="feed">{feed.map((f, i) => <li key={i}>{f}</li>)}</ul>
          )}
        </div>
        <div className="card">
          <h2>Why stamps can't be faked</h2>
          <p>Wanderhat never takes your word for it. When you press Visit, a small checker on the chain reads the app's
            own records and only stamps you if you really used it. Not even we can hand out a stamp.</p>
          <details>
            <summary>How rare is my gnome?</summary>
            <p className="muted small">Each gnome is rolled on-chain at its first stamp: 10 traits, from hats to companions.
              The first 10 wallets to hatch are Founders.</p>
            <table className="odds"><tbody>
              {TIERS.map(([t, p]) => <tr key={t}><td><span className={`tier tier-${t.toLowerCase()}`}>{t}</span></td><td>{p}</td></tr>)}
            </tbody></table>
          </details>
        </div>
      </section>
    </>
  )
}
