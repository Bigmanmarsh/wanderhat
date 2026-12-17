import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWallet } from '../wallet'
import { call, callMany, type Step } from '../chain/adena'
import { starterGnot } from '../chain/house'
import { getAllStops, getCrawls, getGnome, nftOf, getStops, isReady, qeval, questProgress, stitchColor, tttStats, type QuestProgress, type Stop } from '../chain/rpc'
import { APP, EFFORT, EFFORT_LABEL, GUIDES, HEARTH, IS_MAINNET, LEVEL_AT, LEVEL_NAMES, MAX_LEVEL, NFT, QUESTS, STEPS, TTT, effortRank, levelFor, questsOf, shotOf, tierMark, web, type Quest } from '../chain/config'
import { OrgenPanel, SeerhallPanel } from '../components/QuickStops'
import TaproomPanel from '../components/Taproom'
import TicTacToe from '../components/TicTacToe'
import { GnomeImg, Note, Spinner, Tier, gnotText, useLoad, Toast } from '../components/ui'
import LevelUp, { useLevelUp } from '../components/LevelUp'

const STITCH = 'gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch'

// Keyed by wallet: switching accounts in Adena starts the page fresh, so the
// old wallet's gnome, level or messages never show for the new one.
export default function Me() {
  const w = useWallet()
  return <MeFor key={w.addr ?? 'none'} />
}

function MeFor() {
  const w = useWallet()
  const [bump, setBump] = useState(0)
  const [g, gErr] = useLoad(() => (w.addr ? getGnome(w.addr) : Promise.resolve(undefined)), [w.addr, bump])
  const [stops] = useLoad(getStops)
  // Which stops the chain already shows you've done (so only Visit is left).
  // Re-checked every 12 s: some apps finish on their own (the house gnome
  // settles a Taproom round), so Visit lights up without a reload.
  const [readyTick, setReadyTick] = useState(0)
  useEffect(() => { const t = setInterval(() => setReadyTick((x) => x + 1), 12000); return () => clearInterval(t) }, [])
  const [ready] = useLoad(async () => {
    if (!w.addr || !stops) return {} as Record<string, boolean>
    const pairs = await Promise.all(stops.map(async (s) => [s.key, GUIDES[s.key]?.askName || GUIDES[s.key]?.action === 'ttt' ? false : await isReady(s.checker, w.addr!).catch(() => false)] as const))
    return Object.fromEntries(pairs)
  }, [w.addr, stops, bump, readyTick])
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error' | 'info'; text: string } | null>(null)
  const [busy, setBusy] = useState('')
  const [crawls] = useLoad(getCrawls)
  const [nft] = useLoad(() => (w.addr ? nftOf(w.addr) : Promise.resolve(null)), [w.addr, bump])
  // Harder tasks at each stop: progress for this wallet, and which quest stops the Hearth has switched on.
  const [qp] = useLoad(async () => {
    if (!w.addr) return null
    const [q, t] = await Promise.all([questProgress(w.addr), tttStats(w.addr)])
    if (!q && !t) return null
    const out: QuestProgress = { ...(q ?? {}) }
    // Tic-tac-toe's harder stamps are counted by its own checker.
    if (t) {
      out['tictactoe-2'] = { have: t.played, need: 3, stamped: false }
      out['tictactoe-3'] = { have: t.draws + t.wins, need: 1, stamped: false }
      out['tictactoe-4'] = { have: t.wins, need: 1, stamped: false }
    }
    return out
  }, [w.addr, bump, readyTick])
  const [qOn] = useLoad(async () => new Set((await getAllStops()).filter((s) => (s.checker === QUESTS || s.checker === TTT) && s.active).map((s) => s.key)), [bump])
  // Levels 1 to 10 come from the stamp count (the Hearth's own level stops at 3).
  const level = g ? levelFor(g.stamps.length) : undefined
  const [jump, closeJump] = useLevelUp(w.addr ?? undefined, level)

  if (!w.addr) {
    return (
      <section className="center card narrow">
        <h1>My gnome</h1>
        {w.installed
          ? <><p>Connect your Adena wallet to see or get your gnome.</p>
            <button className="btn" onClick={w.connect} disabled={w.busy}>{w.busy ? 'Connecting…' : 'Connect Adena'}</button></>
          : <p>You need the Adena wallet first. <Link to="/start">Start here: it's 3 quick steps.</Link></p>}
        {w.error && <Note kind="error">{w.error}</Note>}
        <p className="muted small">No wallet yet? <Link to="/tour">Take a peek at the game</Link> (no wallet needed), or <Link to="/garden">see everyone's gnomes</Link>.</p>
      </section>
    )
  }
  const addr = w.addr

  async function run(label: string, fn: () => Promise<void>, okText: string) {
    setBusy(label); setMsg({ kind: 'info', text: 'Confirm in Adena. After you approve, the chain takes a few seconds…' })
    try {
      await fn()
      setMsg({ kind: 'ok', text: okText })
      setBump((b) => b + 1)
      // Re-read again shortly: the node can lag a block behind the wallet.
      setTimeout(() => setBump((b) => b + 1), 3000)
      setTimeout(() => setBump((b) => b + 1), 8000)
    } catch (e) {
      setMsg({ kind: 'error', text: (e as Error).message })
    } finally { setBusy('') }
  }

  // The public crawl paying the most right now, if any.
  const paidCrawl = () => (crawls ?? [])
    .filter((c) => !c.private && !c.hidden && c.perFinish > 0 && c.pool >= c.perFinish)
    .sort((a, b) => b.perFinish - a.perFinish)[0]
  const join = () => run('join', async () => {
    // Brand-new wallet: the house sends starter GNOT first, so there's no faucet step.
    setMsg({ kind: 'info', text: 'Checking your wallet…' })
    const sent = await starterGnot(addr).catch((e) => { throw new Error(`${(e as Error).message} You can also get free test GNOT from the faucet: see Start here.`) })
    setMsg({ kind: 'info', text: sent ? 'We sent you 5 free test GNOT for fees. Now confirm in Adena…' : 'Confirm in Adena…' })
    // Put the new gnome on the best paying crawl in the same popup: rewards
    // only pay for stamps earned after joining, so joining first matters.
    const best = paidCrawl()
    if (best) {
      await callMany(addr, [{ pkg: HEARTH, func: 'Join', args: [] }, { pkg: HEARTH, func: 'JoinCrawl', args: [best.id] }],
        { gas: 90_000_000, landed: async () => !!(await getGnome(addr)) })
    } else {
      await call(addr, HEARTH, 'Join', [], { gas: 30_000_000, landed: async () => !!(await getGnome(addr)) })
    }
  }, paidCrawl()
    ? `Welcome! Your egg is here, and you're on “${paidCrawl()!.title}”: finish its route to win ${gnotText(paidCrawl()!.perFinish)} GNOT. Visit a stop to hatch your egg.`
    : 'Welcome! Your egg is here. Visit a stop to hatch it.')

  const joinPaid = (id: string) => run('crawl', () => call(addr, HEARTH, 'JoinCrawl', [id], {
    gas: 60_000_000, landed: async () => !!(await getGnome(addr))?.crawls.includes(id),
  }), 'You are on the crawl. Every route stamp you earn from now on counts toward its reward.')

  const visit = (s: Stop) => run(s.key, async () => {
    // Some checkers need a name from the player (e.g. their Realm Rumble bot); the chain checks it.
    const ask = GUIDES[s.key]?.askName
    const args: string[] = []
    if (ask) {
      const name = (window.prompt(ask) ?? '').trim()
      if (!name) throw new Error('No name typed, so nothing was sent.')
      args.push(name)
    } else if ((await isReady(s.checker, addr).catch(() => null)) === false) {
      // null = the read failed (the public RPC sometimes can't see new realms); let the chain decide.
      throw new Error(`The chain doesn't show you at ${s.name} yet. ${GUIDES[s.key]?.hint ?? s.how}`)
    }
    await call(addr, s.checker, 'Visit', args, {
      gas: 80_000_000, landed: async () => !!(await getGnome(addr))?.stamps.includes(s.key),
    })
  }, `Stamped at ${s.name}!`)

  // The app action and the stamp go in ONE transaction: one Adena popup per stop.
  const visitStep = (s: Stop): Step => ({ pkg: s.checker, func: 'Visit', args: [] })
  const stamped = (key: string) => async () => !!(await getGnome(addr))?.stamps.includes(key)
  const doAndStamp = (s: Stop, action: Step, gas: number) =>
    callMany(addr, [action, visitStep(s)], { gas: gas + 80_000_000, landed: stamped(s.key) })

  const stitch = (s: Stop) => run('stitch', async () => {
    let x = 0, y = 0, c = 0
    for (let i = 0; i < 5; i++) {
      x = Math.floor(Math.random() * 32); y = Math.floor(Math.random() * 32); c = Math.floor(Math.random() * 16)
      if ((await stitchColor(x, y)) !== c) break
    }
    await doAndStamp(s, { pkg: STITCH, func: 'Place', args: [String(x), String(y), String(c)] }, 30_000_000)
  }, `Stitch placed and stamped at ${s.name}!`)

  // The v2 checker proves real wrapping: Begin snapshots your balance and the
  // wugnot supply, Deposit mints, Visit checks both grew. All in one approval.
  const wrap = (s: Stop) => run('wrap', () => {
    const deposit: Step = { pkg: 'gno.land/r/gnoland/wugnot', func: 'Deposit', args: [], send: '100000ugnot' }
    if (s.checker.endsWith('/v1')) return doAndStamp(s, deposit, 40_000_000)
    return callMany(addr, [{ pkg: s.checker, func: 'Begin', args: [] }, deposit, visitStep(s)], { gas: 140_000_000, landed: stamped(s.key) })
  },
    `Wrapped 0.1 GNOT and stamped at ${s.name}!`)

  // App action + stamp in one popup, for apps we can call directly.
  const enter = (s: Stop) => run('enter', () => doAndStamp(s, { pkg: APP.undercroft, func: 'Enter', args: [] }, 40_000_000),
    `You climbed down into the Undercroft and got stamped at ${s.name}!`)
  const joinSeason = (s: Stop) => run('season', () => doAndStamp(s, { pkg: APP.coblyn, func: 'Join', args: [] }, 60_000_000),
    `You joined the Coblyn mining season and got stamped! Mine on coblyn.xyz whenever you like.`)
  const forecast = (s: Stop, id: number, prob: number) => run('forecast', () => doAndStamp(s, { pkg: APP.seerhall, func: 'Forecast', args: [String(id), String(prob)] }, 40_000_000),
    `You forecast ${prob}% on question #${id} and got stamped at ${s.name}!`)
  const vote = (s: Stop, round: number, choice: number) => run('vote', () => doAndStamp(s, { pkg: APP.orgen, func: 'Vote', args: [String(round), String(choice)] }, 60_000_000),
    `Your vote is in for round ${round}, and you got stamped at ${s.name}!`)

  const questVisit = (q: Quest) => run('q-' + q.key, async () => {
    if (q.stop === 'tictactoe') {
      // The tic-tac-toe checker stamps from a finished game: re-count the last one.
      const g = localStorage.getItem(`wh-ttt-${addr}`)
      if (!g) throw new Error('Play a game on the tic-tac-toe card first.')
      return call(addr, TTT, 'Record', [g], { gas: 70_000_000, landed: stamped(q.key) })
    }
    return call(addr, QUESTS, 'Visit', [q.key], { gas: 80_000_000, landed: stamped(q.key) })
  }, `Stamped: ${q.name}!`)
  // Play again after the stamp: these apps can be used over and over, and it counts toward the harder stamps.
  const forecastAgain = (id: number, prob: number) => run('forecast', () => call(addr, APP.seerhall, 'Forecast', [String(id), String(prob)], { gas: 40_000_000 }),
    `You forecast ${prob}% on question #${id}.`)
  const voteAgain = (round: number, choice: number) => run('vote', () => call(addr, APP.orgen, 'Vote', [String(round), String(choice)], { gas: 60_000_000 }),
    `Your vote is in for round ${round}.`)

  const mintNft = () => run('nft', () => call(addr, NFT, 'Mint', [], {
    gas: 80_000_000, landed: async () => !!(await nftOf(addr)),
  }), 'Your gnome is now a soulbound NFT. Its picture keeps updating as it earns stamps.')

  const register = (s: Stop) => {
    const raw = window.prompt('Pick your name: 5 to 13 lowercase letters, a to z only (for example: marshall). We add "nym-" in front and 3 random digits at the end, as the chain requires.')
    if (raw === null) return
    const stem = raw.trim().toLowerCase()
    if (!/^[a-z]{5,13}$/.test(stem)) { setMsg({ kind: 'error', text: 'Use 5 to 13 letters, a to z only, no spaces or numbers.' }); return }
    if (/^(gl|g1|gno|atom|atone|photon|cosmos)/.test(stem)) { setMsg({ kind: 'error', text: 'Names cannot start with gl, g1, gno, atom, atone, photon or cosmos. Try another.' }); return }
    const name = `nym-${stem}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`
    run('name', () => doAndStamp(s, { pkg: 'gno.land/r/sys/namereg/v0', func: 'Register', args: [name] }, 40_000_000),
      `You are now ${name}, and stamped at ${s.name}!`)
  }

  if (g === undefined && !gErr) return <Spinner />

  return (
    <>
      <Toast msg={msg} onClose={() => setMsg(null)} />
      {jump && <LevelUp addr={addr} from={jump.from} to={jump.to} stamps={g ? g.stamps.length : 0} onClose={closeJump} />}
      {gErr && <Note kind="error">Couldn't read the chain: {gErr}</Note>}
      {g === null ? (
        <section className="center card narrow">
          <h1>You don't have a gnome yet</h1>
          <p>It's free. You'll get an egg that hatches at your first stop.</p>
          <button className="btn" onClick={join} disabled={!!busy}>{busy === 'join' ? 'Waiting…' : 'Get my gnome'}</button>
          {!IS_MAINNET && <p className="muted small">Brand-new wallet? We send you 5 free test GNOT for the fees.</p>}
        </section>
      ) : g && (
        <section className="me">
          <div className="me-art">
            <GnomeImg addr={addr} size={300} bump={bump} />
            <p className="row center-row">
              <Link className="btn ghost small" to={`/g/${addr}`}>Public page</Link>
              <a className="btn ghost small" target="_blank" rel="noreferrer"
                href={`https://x.com/intent/post?text=${encodeURIComponent(`My ${g.tier || 'new'} gnome is wandering through Gno.land 🎩`)}&url=${encodeURIComponent(location.origin + '/g/' + addr)}`}>Share on X</a>
            </p>
            {g.hatched && nft === '' && (
              <p><button className="btn small" onClick={mintNft} disabled={!!busy}>{busy === 'nft' ? 'Waiting…' : 'Make my gnome an NFT'}</button>
                <br /><span className="muted small">Free apart from the fee. Soulbound: it stays yours and can't be sold.</span></p>
            )}
            {nft && <p className="small"><a href={web(NFT) + ':token/' + nft} target="_blank" rel="noreferrer">Soulbound NFT #{nft} ↗</a></p>}
          </div>
          <div>
            <h1>{g.hatched ? <>{g.founder && 'Founder '}<Tier t={g.tier} /> gnome</> : 'An egg, waiting to hatch'}</h1>
            <p className="muted">Level {level} of {MAX_LEVEL} ({LEVEL_NAMES[level ?? 0]}) · {g.stamps.length} {g.stamps.length === 1 ? "stamp" : "stamps"} · {g.items.length} {g.items.length === 1 ? "item" : "items"}</p>
            <h2>Stops</h2>
            {(() => {
              const pc = paidCrawl()
              if (!pc || g.crawls.includes(pc.id)) return null
              const left = pc.stops.filter((k) => !g.stamps.includes(k)).length
              if (left === 0) return null
              return (
                <Note kind="info">
                  <b>{gnotText(pc.perFinish)} GNOT</b> for finishing “{pc.title}”. Join it <b>before</b> your next stamp: the reward only
                  pays if you earn a route stamp after joining.{' '}
                  <button className="btn small" onClick={() => joinPaid(pc.id)} disabled={!!busy}>{busy === 'crawl' ? 'Waiting…' : 'Join the crawl'}</button>
                </Note>
              )
            })()}
            {g.stamps.length === 0 && stops?.some((s) => s.active && s.key === 'usernames') && (
              <Note kind="info"><b>New here? Start with Gno.land usernames below.</b> One click gives you a free gno.land name and your first stamp, and your egg hatches. The easy stops are at the top; each one says how hard it is.</Note>
            )}
            {!stops ? <Spinner /> : (
              <div className="stops">
                {stops.filter((s) => s.active).sort((a, b) => Number(g.stamps.includes(a.key)) - Number(g.stamps.includes(b.key)) || effortRank(a.key) - effortRank(b.key)).map((s) => {
                  const done = g.stamps.includes(s.key)
                  const guide = GUIDES[s.key]
                  return (
                    <div key={s.key} className={`stop ${done ? 'done' : ''} ${(!done && ['taproom', 'forecast', 'vote'].includes(guide?.action ?? '')) || guide?.action === 'ttt' ? 'wide' : ''}`}>
                      <div className="stop-main">
                        {shotOf(s.key) && <img className="stop-thumb" src={shotOf(s.key)!} alt="" loading="lazy" width={128} height={72} />}
                        <div>
                        <b>{s.name}</b> {done && <span className="check">✓ stamped</span>}
                        {!done && EFFORT[s.key] && <span className={`pill effort ${EFFORT[s.key]}`}>{EFFORT_LABEL[EFFORT[s.key]]}</span>}
                        <p className="muted small">{guide?.hint ?? s.how}</p>
                        {!done && STEPS[s.key] && (
                          <details className="howto small"><summary>How to do it, step by step</summary>
                            <ol>{STEPS[s.key].map((t, i) => <li key={i}>{t}</li>)}<li><b>Come back to this page and press Visit.</b>{guide?.askName ? ' Type your bot\'s name when asked.' : ''} The chain checks the app\'s records and stamps your gnome.</li></ol>
                          </details>
                        )}
                        {done && guide?.action === 'ttt' && <div className="row"><TicTacToe addr={addr} run={run} busy={busy} live={s.active} /></div>}
                        {done && (guide?.action === 'forecast' || guide?.action === 'vote') && (
                          <details className="again small">
                            <summary>{guide.action === 'forecast' ? 'Forecast another question' : 'Vote in this round'}</summary>
                            <div className="row">
                              {guide.action === 'forecast'
                                ? <SeerhallPanel busy={!!busy} fallback={guide.url!} again onGo={forecastAgain} />
                                : <OrgenPanel busy={!!busy} fallback={guide.url!} again load={() => qeval(APP.orgen, 'CurrentRound()')} onGo={voteAgain} />}
                            </div>
                          </details>
                        )}
                        {qp && <QuestRows quests={questsOf(s.key)} qp={qp} on={qOn} stamps={g.stamps} busy={busy} onVisit={questVisit} />}
                        </div>
                      </div>
                      {!done && (
                        <div className="row">
                          {ready?.[s.key] ? <span className="check">Done in the app ✓ now press Visit</span>
                            : guide?.action === 'stitch'
                            ? <button className="btn small" onClick={() => stitch(s)} disabled={!!busy}>{busy === 'stitch' ? 'Waiting…' : guide.label}</button>
                            : guide?.action === 'taproom'
                            ? <TaproomPanel addr={addr} run={run} busy={busy} />
                            : guide?.action === 'ttt'
                            ? <TicTacToe addr={addr} run={run} busy={busy} live={s.active} />
                            : guide?.action === 'wrap'
                            ? <button className="btn small" onClick={() => wrap(s)} disabled={!!busy}>{busy === 'wrap' ? 'Waiting…' : guide.label}</button>
                            : guide?.action === 'enter'
                            ? <button className="btn small" onClick={() => enter(s)} disabled={!!busy}>{busy === 'enter' ? 'Waiting…' : guide.label}</button>
                            : guide?.action === 'join'
                            ? <button className="btn small" onClick={() => joinSeason(s)} disabled={!!busy}>{busy === 'season' ? 'Waiting…' : guide.label}</button>
                            : guide?.action === 'forecast'
                            ? <SeerhallPanel busy={!!busy} fallback={guide.url!} onGo={(id, p) => forecast(s, id, p)} />
                            : guide?.action === 'vote'
                            ? <OrgenPanel busy={!!busy} fallback={guide.url!} load={() => qeval(APP.orgen, 'CurrentRound()')} onGo={(r, c) => vote(s, r, c)} />
                            : guide?.action === 'name'
                            ? <button className="btn small" onClick={() => register(s)} disabled={!!busy}>{busy === 'name' ? 'Waiting…' : guide.label}</button>
                            : guide?.url && <a className="btn ghost small" href={guide.url} target="_blank" rel="noreferrer">{guide.label}</a>}
                          {!ready?.[s.key] && ['enter', 'join', 'forecast', 'vote'].includes(guide?.action ?? '') && guide?.url && (
                            <a className="muted small" href={guide.url} target="_blank" rel="noreferrer">or open {s.name} ↗</a>
                          )}
                          {/* One-click stops stamp in the same popup; the rest need Visit after using the app. */}
                          {(ready?.[s.key] || !['stitch', 'wrap', 'name', 'enter', 'join', 'forecast', 'vote', 'ttt'].includes(guide?.action ?? '')) && (
                            <button className={ready?.[s.key] ? 'btn small' : 'btn ghost small'} onClick={() => visit(s)} disabled={!!busy}>{busy === s.key ? 'Checking…' : 'Visit'}</button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            {g.hatched && <WhatsNext stamps={g.stamps.length} level={level ?? 0} claimable={g.claimable}
              stopsLeft={(stops ? stops.filter((s) => s.active && !g.stamps.includes(s.key)).length : 0) + (qOn ? [...qOn].filter((k) => !g.stamps.includes(k)).length : 0)}
              crawls={crawls?.filter((c) => !c.private && !c.hidden && !g.crawls.includes(c.id)) ?? []}
              onCollect={() => run('claim', () => call(addr, HEARTH, 'ClaimReward', [], { gas: 30_000_000 }), 'Collected. The GNOT is in your wallet.')}
              busy={!!busy} />}
          </div>
        </section>
      )}
    </>
  )
}

/** The harder tasks at one stop, each its own stamp: progress, then a button once it's done. */
function QuestRows({ quests, qp, on, stamps, busy, onVisit }: {
  quests: Quest[]; qp: QuestProgress; on: Set<string> | undefined; stamps: string[]; busy: string; onVisit: (q: Quest) => void
}) {
  if (!quests.length) return null
  const unitText = (q: Quest, n: number) => (q.unit === 'ugnot' ? `${gnotText(n)} GNOT` : `${n} ${q.unit}`)
  return (
    <ul className="quests">
      {quests.map((q) => {
        const p = qp[q.key], have = Math.max(0, p?.have ?? 0), done = stamps.includes(q.key) || p?.stamped
        const ready = !done && have >= q.need
        const pct = Math.min(100, Math.round((have / q.need) * 100))
        return (
          <li key={q.key} className={done ? 'done' : ready ? 'ready' : ''}>
            <span className="q-tier">{tierMark(q.tier)}</span>
            <div className="q-body">
              <b>{q.name}</b> <span className="muted small">{q.task}</span>
              {!done && <div className="q-bar" aria-label={`${have} of ${q.need}`}><i style={{ width: `${Math.max(3, pct)}%` }} /></div>}
              {!done && <span className="muted small">{q.unit === 'ugnot' ? `${gnotText(Math.min(have, q.need))} of ${gnotText(q.need)} GNOT` : `${Math.min(have, q.need)} of ${unitText(q, q.need)}`}</span>}
            </div>
            {done ? <span className="check">✓</span>
              : ready ? (on?.has(q.key)
                ? <button className="btn small" disabled={!!busy} onClick={() => onVisit(q)}>{busy === 'q-' + q.key ? 'Checking…' : 'Get stamped'}</button>
                : <span className="muted small">Done ✓ stamp opens soon</span>)
              : null}
          </li>
        )
      })}
    </ul>
  )
}

/** After the first stamps: always something to do next. */
function WhatsNext({ stamps, level, claimable, stopsLeft, crawls, onCollect, busy }: {
  stamps: number; level: number; claimable: number; stopsLeft: number
  crawls: { id: string; title: string; perFinish: number; pool: number }[]
  onCollect: () => void; busy: boolean
}) {
  const next = LEVEL_AT[level + 1]
  const from = LEVEL_AT[level]
  const pct = next ? Math.round(((stamps - from) / (next - from)) * 100) : 100
  const paid = crawls.filter((c) => c.perFinish > 0 && c.pool >= c.perFinish)
  return (
    <section className="next">
      <h2>What's next</h2>
      <div className="next-list">
        <div className="next-item"><div style={{ flex: 1 }}>
          <p><b>{next ? `Level ${level + 1}: ${LEVEL_NAMES[level + 1]}` : 'Top level reached'}</b></p>
          <div className="lvl-bar"><i style={{ width: `${Math.max(4, Math.min(100, pct))}%` }} /></div>
          <p className="muted small">{next ? `${stamps} of ${next} stamps. ${stopsLeft > 0 ? `${stopsLeft} stamp${stopsLeft === 1 ? '' : 's'} are waiting above: the stops, and the harder tasks (II, III, IV) under each one.` : 'You have every stamp so far. New stops arrive as more Gno apps join.'}` : 'Your gnome is a Legend of the Tavern.'}</p>
        </div></div>
        {claimable > 0 && (
          <div className="next-item"><p><b>You earned {gnotText(claimable)} GNOT</b> from crawls.</p>
            <button className="btn small" onClick={onCollect} disabled={busy}>Collect</button></div>
        )}
        <div className="next-item"><p><b>Play a Taproom round.</b> <span className="muted small">Win GNOT by guessing 2/3 of the average.</span></p>
          <Link className="btn ghost small" to="/taproom">Play</Link></div>
        <div className="next-item"><p><b>{paid.length ? `${paid.length} crawl${paid.length === 1 ? '' : 's'} paying GNOT` : crawls.length ? `${crawls.length} crawl${crawls.length === 1 ? '' : 's'} to walk` : 'Walk a crawl'}.</b> <span className="muted small">Routes through several stops.</span></p>
          <Link className="btn ghost small" to="/crawls">See crawls</Link></div>
        <div className="next-item"><p><b>Make a crawl for your friends.</b> <span className="muted small">Pick stops, add a reward, share the link.</span></p>
          <Link className="btn ghost small" to="/crawls/new">Make one</Link></div>
      </div>
    </section>
  )
}
