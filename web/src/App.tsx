import { FEEDBACK, IS_MAINNET, MAINNET_LIVE, NET_NAME, switchNet } from './chain/config'
import { NavLink, Route, Routes, Link } from 'react-router-dom'
import { useWallet } from './wallet'
import Home from './pages/Home'
import Me from './pages/Me'
import Garden from './pages/Garden'
import Perks from './pages/Perks'
import Stops from './pages/Stops'
import GnomePage from './pages/GnomePage'
import Start from './pages/Start'
import Tour from './pages/Tour'
import TaproomPage from './pages/TaproomPage'
import { CrawlList, CrawlNew, CrawlView } from './pages/Crawls'
import Feedback from './components/Feedback'
import WalletMenu from './components/WalletMenu'
import ChainBanner from './components/ChainBanner'

export default function App() {
  const w = useWallet()
  return (
    <>
      <header className="top">
        <Link to="/" className="brand"><img src="/hat.svg" width="28" height="28" alt="" /> Wanderhat</Link>
        <nav>
          {!w.addr && <NavLink to="/start" className="start-here">Start here</NavLink>}
          <NavLink to="/me">My gnome</NavLink>
          <NavLink to="/stops">Stops</NavLink>
          <NavLink to="/crawls">Crawls</NavLink>
          <NavLink to="/taproom">Taproom</NavLink>
          <NavLink to="/garden">Leaderboard</NavLink>
          <NavLink to="/perks">Perks</NavLink>
          {w.addr && <NavLink to="/start">Help</NavLink>}
        </nav>
        {w.addr
          ? <WalletMenu />
          : <button className="btn small" onClick={w.connect} disabled={w.busy}>{w.busy ? 'Connecting…' : 'Connect Adena'}</button>}
      </header>
      <main>
        <ChainBanner />
        {w.error && !w.addr && (
          <div className="note note-error">
            {w.error}{' '}
            {w.error.includes('not installed') && <>Open this page in the browser where Adena is installed, or <Link to="/start">set it up</Link>.</>}
          </div>
        )}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/me" element={<Me />} />
          <Route path="/stops" element={<Stops />} />
          <Route path="/garden" element={<Garden />} />
          <Route path="/perks" element={<Perks />} />
          <Route path="/taproom" element={<TaproomPage />} />
          <Route path="/crawls" element={<CrawlList />} />
          <Route path="/crawls/new" element={<CrawlNew />} />
          <Route path="/crawls/:id" element={<CrawlView />} />
          <Route path="/g/:addr" element={<GnomePage />} />
          <Route path="/start" element={<Start />} />
          <Route path="/tour" element={<Tour />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Back to the Hearth</Link></p>} />
        </Routes>
      </main>
      <footer>
        Wanderhat runs on {NET_NAME}. Every stamp is checked by the chain, not by this website.
        {MAINNET_LIVE && <>{' '}<button className="linklike" onClick={() => switchNet(IS_MAINNET ? 'testnet' : 'mainnet')}>
          {IS_MAINNET ? 'Practise free on testnet' : 'Switch to mainnet'}</button>{' ·'}</>}
        {' '}<a href={`https://github.com/${FEEDBACK.repo}`} target="_blank" rel="noreferrer">Code on GitHub</a>
      </footer>
      <Feedback />
    </>
  )
}
