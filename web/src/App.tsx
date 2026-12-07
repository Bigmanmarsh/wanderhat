import { NavLink, Route, Routes, Link } from 'react-router-dom'
import { useWallet } from './wallet'
import { short } from './components/ui'
import Home from './pages/Home'
import Me from './pages/Me'
import Garden from './pages/Garden'
import Stops from './pages/Stops'
import GnomePage from './pages/GnomePage'
import Start from './pages/Start'
import Feedback from './components/Feedback'

export default function App() {
  const w = useWallet()
  return (
    <>
      <header className="top">
        <Link to="/" className="brand"><img src="/hat.svg" width="28" height="28" alt="" /> Wanderhat</Link>
        <nav>
          <NavLink to="/me">My gnome</NavLink>
          <NavLink to="/stops">Stops</NavLink>
          <NavLink to="/garden">Garden</NavLink>
          <NavLink to="/start">How to start</NavLink>
        </nav>
        {w.addr
          ? <span className="addr" title={w.addr}>● {short(w.addr)}</span>
          : <button className="btn small" onClick={w.connect} disabled={w.busy}>{w.busy ? 'Connecting…' : 'Connect Adena'}</button>}
      </header>
      <main>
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
          <Route path="/g/:addr" element={<GnomePage />} />
          <Route path="/start" element={<Start />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Back to the Hearth</Link></p>} />
        </Routes>
      </main>
      <footer>
        Wanderhat runs on the Gno.land Onyx testnet. Every stamp is checked by the chain, not by this website.
      </footer>
      <Feedback />
    </>
  )
}
