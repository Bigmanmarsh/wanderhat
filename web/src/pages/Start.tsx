import { Link } from 'react-router-dom'
import { FAUCET } from '../chain/config'
import { useWallet } from '../wallet'
import { short } from '../components/ui'

export default function Start() {
  const w = useWallet()
  return (
    <section className="card narrow">
      <h1>How to start</h1>
      <p className="muted">Takes about 2 minutes, and it's all free. Wanderhat lives on Gno.land's test network, so the coins aren't real money.</p>
      <ol className="steps">
        <li className={w.installed ? 'ok' : ''}>
          <b>Install the Adena wallet</b> (a browser extension, like MetaMask for Gno.land).{' '}
          <a href="https://www.adena.app" target="_blank" rel="noreferrer">adena.app</a>. Create a wallet and keep its recovery phrase safe.
        </li>
        <li className={w.addr ? 'ok' : ''}>
          <b>Connect it here.</b> We'll ask Adena to switch to the Onyx test network (onyx-1) for you.{' '}
          {w.addr ? <>Connected as {short(w.addr)}.</> : <button className="btn small" onClick={w.connect} disabled={!w.installed || w.busy}>Connect Adena</button>}
        </li>
        <li>
          <b>Free test GNOT comes to you.</b> A brand-new wallet gets 5 test GNOT from us when you press Get my gnome, enough for your first stamps. Need more later? Use the <a href={FAUCET} target="_blank" rel="noreferrer">faucet</a> (pick Onyx).
        </li>
        <li><b>Get your gnome</b> on <Link to="/me">My gnome</Link>, then visit your first stop to hatch it.</li>
      </ol>
    </section>
  )
}
