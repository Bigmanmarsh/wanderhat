import { Link } from 'react-router-dom'
import { useWallet } from '../wallet'
import { qeval, qevalString } from '../chain/rpc'
import { web } from '../chain/config'
import TaproomPanel, { TAPROOM } from '../components/Taproom'
import { Note, Spinner, short, useLoad, useRunner, Toast } from '../components/ui'

type Round = { id: number; commitEnd: number; revealEnd: number; settled: boolean; entries: { addr: string; revealed: boolean }[] }

async function recentRounds(): Promise<Round[]> {
  const n = Number((await qeval(TAPROOM, 'RoundCount()')).match(/\d+/)![0])
  const from = Math.max(0, n - 8)
  const list: Round[] = JSON.parse(await qevalString(TAPROOM, `RoundsJSON(${from}, 8)`))
  return list.filter((x) => x.entries.length > 0).reverse()
}

export default function TaproomPage() {
  const w = useWallet()
  const r = useRunner()
  const [rounds, err] = useLoad(recentRounds, [r.busy])
  const now = Math.floor(Date.now() / 1000)
  const state = (x: Round) => x.settled ? 'Finished'
    : now < x.commitEnd ? 'Open to join' : now < x.revealEnd ? 'Revealing' : 'Waiting to be settled'
  return (
    <>
      <h1>Taproom</h1>
      <p className="lead">A guessing game for 2 or more players. Everyone picks a number from 0 to 100. Whoever is closest to <b>2/3 of the average</b> wins the pot.</p>
      <div className="split">
        <div className="card">
          <h2>Play a round</h2>
          <Toast msg={r.msg} onClose={() => r.setMsg(null)} />
          {w.addr
            ? <TaproomPanel addr={w.addr} run={r.run} busy={r.busy} />
            : <><p>{new URLSearchParams(window.location.search).has('room') ? <><b>You're invited to Taproom room #{new URLSearchParams(window.location.search).get('room')}.</b> Connect your wallet to join it.</> : 'Connect your wallet to play.'}</p><button className="btn" onClick={w.connect} disabled={w.busy}>Connect Adena</button></>}
        </div>
        <div className="card">
          <h2>How it works</h2>
          <ol className="steps">
            <li><b>Join</b> with 1 GNOT. Your number is sealed, so nobody can copy it.</li>
            <li><b>Reveal</b> your number when the join window closes (5 minutes in a public round, 30 in a private room).</li>
            <li><b>Settle</b> after the reveal window. The closest pick wins the pot. Against the house gnome, it settles for you.</li>
          </ol>
          <p className="muted small">If fewer than 2 players reveal, the round is void and everyone can collect their 1 GNOT back. Playing also earns the Taproom stamp for your gnome. Taproom is a separate app; <a href={web(TAPROOM)} target="_blank" rel="noreferrer">see it on gno.land</a>.</p>
        </div>
      </div>
      <h2>Recent rounds</h2>
      {err && <Note kind="error">{err}</Note>}
      {!rounds ? <Spinner /> : rounds.length === 0 ? <p className="muted">No rounds yet. Start the first one.</p> : (
        <table className="odds">
          <tbody>
            {rounds.map((x) => (
              <tr key={x.id}>
                <td>Round #{x.id}</td>
                <td>{x.entries.length} player{x.entries.length === 1 ? '' : 's'}</td>
                <td className="muted small">{x.entries.slice(0, 4).map((e) => short(e.addr)).join(', ')}{x.entries.length > 4 ? '…' : ''}</td>
                <td>{state(x)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="muted small">Tip: press "Start a private room" and send the invite link to a friend. A round needs 2 players to count. <Link to="/crawls">Or walk a crawl.</Link></p>
    </>
  )
}
