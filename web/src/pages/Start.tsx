import { Link } from 'react-router-dom'
import { CHAIN_ID, FAUCET, IS_MAINNET, NET_NAME, switchNet } from '../chain/config'
import { useWallet } from '../wallet'
import { short } from '../components/ui'

export default function Start() {
  const w = useWallet()
  return (
    <section className="card narrow">
      <h1>Start here</h1>
      <p>Wanderhat is a pub crawl through Gno.land apps. You get a gnome. Each time you really use one of the apps on the list, your gnome gets a stamp and an item. Collect stamps to level up, finish crawls to earn GNOT, and unlock perks.</p>
      <p className="muted">{IS_MAINNET
        ? <>Getting set up takes about 5 minutes. You're on Gno.land mainnet, so fees are paid in real GNOT. They're tiny, but you do need a little. Want to look first? <Link to="/tour">Take the pretend tour</Link> (no wallet), or <button className="linklike" onClick={() => switchNet('testnet')}>practise free on testnet</button>.</>
        : <>Takes about 2 minutes, and it's all free. You're on Gno.land's test network, so the coins aren't real money.</>}</p>

      <ol className="steps">
        <li className={w.installed ? 'ok' : ''}>
          <b>Install the Adena wallet.</b> It's a browser extension for Gno.land, like MetaMask is for Ethereum. Get it from{' '}
          <a href="https://www.adena.app" target="_blank" rel="noreferrer">adena.app</a>, create a wallet, and write down its recovery phrase somewhere safe. Nobody, including us, can recover it for you.
        </li>
        <li className={w.addr ? 'ok' : ''}>
          <b>Connect it here.</b> We'll ask Adena to switch to {NET_NAME} ({CHAIN_ID}) for you.{' '}
          {w.addr ? <>Connected as {short(w.addr)}.</> : <button className="btn small" onClick={w.connect} disabled={!w.installed || w.busy}>Connect Adena</button>}
        </li>
        {IS_MAINNET ? (
          <li>
            <b>Get about 1.5 GNOT.</b> There's no free faucet on mainnet. The easiest way is to ask whoever sent you the Wanderhat link, or a friend in the Gno.land community, to send some to your address.
            {w.addr && <> Your address: <code>{w.addr}</code>{' '}
              <button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(w.addr!)}>Copy</button></>}
            <br /><span className="muted small">About 0.1 GNOT covers your gnome and your first stamps. Taproom and some crawls need 1 GNOT more. You can also buy GNOT wherever it's listed and send it to your Adena address.</span>
          </li>
        ) : (
          <li>
            <b>Free test GNOT comes to you.</b> A brand-new wallet gets 5 test GNOT from us when you press Get my gnome, enough for your first stamps. Need more later? Use the <a href={FAUCET} target="_blank" rel="noreferrer">faucet</a> (pick Onyx).
          </li>
        )}
        <li>
          <b>Get your gnome and your first stamp.</b> On <Link to="/me">My gnome</Link>, press <i>Get my gnome</i>, then start with <b>Gno.land usernames</b>. It's one click, gives you a free name, and hatches your egg.
        </li>
        <li>
          <b>Visit more stops.</b> Start with the ones marked <span className="pill effort easy">Easy</span>. Stops on other sites have a step-by-step guide. When you've done the thing in that app, come back and press <b>Visit</b>.
        </li>
      </ol>
      <p><Link className="btn" to="/me">Go to My gnome</Link></p>

      <h2>The words you'll see</h2>
      <dl className="glossary small">
        <dt>Gnome</dt><dd>Your character. It starts as an egg and hatches at your first stamp. Its look is rolled on chain, and it's yours alone.</dd>
        <dt>Stop</dt><dd>A real Gno.land app made by another team: a game, a forecasting hall, time capsules and more.</dd>
        <dt>Stamp</dt><dd>Proof you really used a stop. A small program on the chain reads that app's records before stamping, so stamps can't be faked.</dd>
        <dt>Level</dt><dd>Goes up with stamps, from level 1 at 3 stamps to level 10 (Legend of the Tavern) at 27. Each stop has an easy first stamp and harder tasks (II, III, IV) that each give one more.</dd>
        <dt>Crawl</dt><dd>A route of several stops. Some crawls pay GNOT to everyone who finishes.</dd>
        <dt>Perk</dt><dd>A reward for gnomes at a minimum level, like GNOT or access to a members-only place.</dd>
        <dt>Adena popup</dt><dd>Every action asks Adena to approve. Check what it says, then press Approve. The small fee goes to the network, not to us.</dd>
      </dl>
    </section>
  )
}
