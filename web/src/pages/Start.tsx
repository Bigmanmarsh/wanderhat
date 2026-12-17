import { Link } from 'react-router-dom'
import { CHAIN_ID, FAUCET, IS_MAINNET, NET_NAME } from '../chain/config'
import { useWallet } from '../wallet'
import { short } from '../components/ui'

export default function Start() {
  const w = useWallet()
  return (
    <section className="card narrow">
      <h1>How to start</h1>
      <p className="muted">{IS_MAINNET
        ? <>Takes about 2 minutes. You're on Gno.land mainnet, so fees are paid in real GNOT (a few cents' worth for a whole crawl). Want to try it free first? Switch to testnet at the bottom of the page.</>
        : <>Takes about 2 minutes, and it's all free. You're on Gno.land's test network, so the coins aren't real money.</>}</p>
      <ol className="steps">
        <li className={w.installed ? 'ok' : ''}>
          <b>Install the Adena wallet</b> (a browser extension, like MetaMask for Gno.land).{' '}
          <a href="https://www.adena.app" target="_blank" rel="noreferrer">adena.app</a>. Create a wallet and keep its recovery phrase safe.
        </li>
        <li className={w.addr ? 'ok' : ''}>
          <b>Connect it here.</b> We'll ask Adena to switch to {NET_NAME} ({CHAIN_ID}) for you.{' '}
          {w.addr ? <>Connected as {short(w.addr)}.</> : <button className="btn small" onClick={w.connect} disabled={!w.installed || w.busy}>Connect Adena</button>}
        </li>
        {IS_MAINNET
          ? <li><b>Have a little GNOT.</b> Fees on mainnet are tiny but real: about 1 GNOT covers your gnome and several stamps. GNOT trades on exchanges, or ask a friend to send you some.</li>
          : <li>
              <b>Free test GNOT comes to you.</b> A brand-new wallet gets 5 test GNOT from us when you press Get my gnome, enough for your first stamps. Need more later? Use the <a href={FAUCET} target="_blank" rel="noreferrer">faucet</a> (pick Onyx).
            </li>}
        <li><b>Get your gnome</b> on <Link to="/me">My gnome</Link>, then visit your first stop to hatch it.</li>
      </ol>
    </section>
  )
}
