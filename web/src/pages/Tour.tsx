import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCrawl, getStops, gardenPage, type Stop } from '../chain/rpc'
import { GUIDES, IS_MAINNET } from '../chain/config'
import { GnomeImg, Tier, gnotText, useLoad } from '../components/ui'
import { Thumb } from '../components/StopPics'

/**
 * A pretend crawl for people without a wallet (and judges in a hurry).
 * Nothing is signed or sent: it shows what the real game feels like, using
 * a real hatched gnome from the garden for the reveal.
 */
// Crawl #1's stops, so the tour still works when the testnet is slow or down.
const FALLBACK: Stop[] = [
  ['usernames', 'Gno.land usernames', 'name tag'], ['hearthstitch', 'Hearthstitch', 'thread spool'],
  ['taproom', 'Taproom', 'tankard'], ['wugnot', 'Wrapped GNOT', 'silver coin'],
].map(([key, name, item]) => ({ key, name, item, app: '', checker: '', category: '', how: '', active: true, claims: 0 }))

export default function Tour() {
  const [crawl] = useLoad(() => getCrawl('1'))
  const [all] = useLoad(getStops)
  const [garden] = useLoad(() => gardenPage(1))
  const [done, setDone] = useState<string[]>([])
  const [working, setWorking] = useState('')
  const [phase, setPhase] = useState<'egg' | 'cracking' | 'gnome'>('egg')

  const live: Stop[] = all && crawl
    ? crawl.stops.map((k) => all.find((s) => s.key === k)).filter((s): s is Stop => !!s)
    : (all ?? []).filter((s) => s.active).slice(0, 4)
  const stops = live.length ? live : FALLBACK
  const sample = garden?.rows.find((r) => r.stamps > 0)
  const prize = crawl && crawl.perFinish > 0 ? gnotText(crawl.perFinish) : '2'
  const finished = stops.length > 0 && done.length === stops.length
  const levelUp = done.length >= 3

  const play = (s: Stop) => {
    setWorking(s.key)
    setTimeout(() => {
      setWorking('')
      setDone((d) => [...d, s.key])
      if (phase === 'egg') {
        setPhase('cracking')
        setTimeout(() => setPhase('gnome'), 1800)
      }
    }, 900)
  }

  return (
    <section className="tour">
      <p className="pill">Take a peek · pretend run · nothing touches a wallet</p>
      <h1>{finished ? `Crawl finished. ${prize} GNOT would be yours.` : phase === 'gnome' ? 'Your gnome hatched!' : 'This is your egg.'}</h1>
      <p className="lead">
        {finished ? 'That is the whole game. For real, it takes one wallet and a few clicks, and the GNOT is real test GNOT.'
          : phase === 'egg' ? 'Visit any stop below. Your first stamp hatches it.'
          : 'Every app you visit adds a stamp and an item. Keep going.'}
      </p>

      <div className="tour-grid">
        <div className="tour-art">
          {phase === 'gnome'
            ? <div className="tour-reveal">
                {sample ? <GnomeImg addr={sample.addr} size={260} /> : <img className="gnome" src="/sample-gnome.svg" width={260} height={260} alt="a hatched gnome" />}
                <p><Tier t={sample?.tier ?? 'Common'} /> gnome · rolled on chain</p>
              </div>
            : <Egg cracking={phase === 'cracking'} />}
          {levelUp && <div className="tour-level">⭐ Level up! You're a <b>Regular</b></div>}
        </div>

        <div>
          <div className="tour-bar"><i style={{ width: `${stops.length ? (done.length / stops.length) * 100 : 0}%` }} /></div>
          <p className="muted small">{crawl ? `“${crawl.title}”` : 'Crawl'} · {done.length} of {stops.length || 4} stops</p>
          <div className="stops">
            {stops.map((s) => {
              const isDone = done.includes(s.key)
              const g = GUIDES[s.key]
              return (
                <div key={s.key} className={`stop ${isDone ? 'done' : ''}`}>
                  <div className="stop-main"><Thumb k={s.key} /><div>
                    <b>{s.name}</b> {isDone && <span className="check">✓ stamped · got the {s.item}</span>}
                    <p className="muted small">{isDone ? `The chain checked ${s.name}'s own records.` : g?.hint ?? s.how}</p>
                  </div></div>
                  {!isDone && (
                    <button className="btn small" disabled={!!working || phase === 'cracking'} onClick={() => play(s)}>
                      {working === s.key ? 'Checking…' : (g?.label ?? 'Visit')}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          {finished && (
            <div className="card tour-end">
              <h2>+{prize} GNOT</h2>
              <p>In the real game this lands in your gnome's purse, and you press Collect.</p>
              <div className="row">
                <Link className="btn" to="/me">Do it for real</Link>
                <Link className="btn ghost" to="/start">How to get the wallet</Link>
              </div>
            </div>
          )}
          {!finished && <p className="muted small">Want the real thing? <Link to="/me">Get your free gnome</Link>.{IS_MAINNET ? ' Your egg is free; mainnet fees are tiny.' : ' New wallets get 5 test GNOT from us.'}</p>}
        </div>
      </div>
    </section>
  )
}

export function Egg({ cracking }: { cracking: boolean }) {
  return (
    <svg className={`tour-egg ${cracking ? 'cracking' : ''}`} viewBox="0 0 200 240" width="220" height="264" aria-label="a gnome egg">
      <defs>
        <radialGradient id="eg" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff7e6" /><stop offset=".7" stopColor="#e8d2a8" /><stop offset="1" stopColor="#b8925c" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="226" rx="62" ry="10" fill="#0006" />
      <path d="M100 18 C150 18 178 110 178 150 C178 200 144 226 100 226 C56 226 22 200 22 150 C22 110 50 18 100 18Z" fill="url(#eg)" />
      <circle cx="74" cy="120" r="9" fill="#c8402f" opacity=".7" /><circle cx="128" cy="92" r="6" fill="#4aa3df" opacity=".7" />
      <circle cx="118" cy="160" r="7" fill="#5bbf6a" opacity=".7" />
      {cracking && <path className="crack" d="M40 130 L62 118 L76 136 L96 116 L112 138 L132 120 L150 134 L162 124" fill="none" stroke="#3a2618" strokeWidth="4" strokeLinejoin="round" />}
    </svg>
  )
}
