import { useState } from 'react'
import { APP } from '../chain/config'
import { qevalString } from '../chain/rpc'
import { useLoad } from './ui'

type Q = { id: number; title: string; closeAt: number; crowd: number; n: number }

async function openQuestions(): Promise<Q[]> {
  const ids = (await qevalString(APP.seerhall, 'OpenQuestions()')).split(',').filter(Boolean)
  const out = await Promise.all(ids.slice(0, 8).map(async (id) => {
    const p = (await qevalString(APP.seerhall, `Info(${id})`)).split('|')
    return { id: Number(p[0]), closeAt: Number(p[2]), crowd: Number(p[4]), n: Number(p[5]), title: p.slice(7).join('|') }
  }))
  return out.filter((q) => q.closeAt * 1000 > Date.now() + 60_000)
}

/** Seerhall: pick an open question and a chance, then forecast + stamp in one popup. */
export function SeerhallPanel({ busy, onGo, fallback, again }: { busy: boolean; onGo: (id: number, prob: number) => void; fallback: string; again?: boolean }) {
  const [qs, err] = useLoad(openQuestions, [])
  const [pick, setPick] = useState<number | null>(null)
  const [prob, setProb] = useState(50)
  if (err) return <a className="btn ghost small" href={fallback} target="_blank" rel="noreferrer">Open Seerhall</a>
  if (!qs) return <span className="muted small">Loading questions…</span>
  if (qs.length === 0) return <span className="muted small">No open questions right now. <a href={fallback} target="_blank" rel="noreferrer">Open Seerhall</a></span>
  const q = qs.find((x) => x.id === pick) ?? qs[0]
  return (
    <div className="quick">
      <label className="small">Question
        <select value={q.id} onChange={(e) => setPick(Number(e.target.value))}>
          {qs.map((x) => <option key={x.id} value={x.id}>#{x.id} {x.title}</option>)}
        </select>
      </label>
      <label className="small">How likely is “yes”? <b>{prob}%</b>
        <input type="range" min={1} max={99} value={prob} onChange={(e) => setProb(Number(e.target.value))} />
      </label>
      {q.n > 0 && <span className="muted small">The crowd says {q.crowd}% ({q.n} {q.n === 1 ? 'forecast' : 'forecasts'}).</span>}
      <button className="btn small" disabled={busy} onClick={() => onGo(q.id, prob)}>{busy ? 'Waiting…' : again ? `Forecast ${prob}%` : `Forecast ${prob}% & get stamped`}</button>
    </div>
  )
}

type Round = { number: number; title: string; text: string; open: boolean; choices: { i: number; label: string; kind: string }[] }

/** Parses Orgen's CurrentRound() as qeval prints it (a Go struct). */
export function parseRound(text: string): Round {
  const raw = text.trim()
  const head = raw.match(/^\(?struct\{\((\d+) int\),\("((?:[^"\\]|\\.)*)" string\),\("((?:[^"\\]|\\.)*)" string\)/)
  const choices = Array.from(raw.matchAll(/struct\{\((\d+) int\),\("((?:[^"\\]|\\.)*)" string\),\("(\w*)" string\)/g))
    .map((m) => ({ i: Number(m[1]), label: m[2], kind: m[3] }))
  const tail = raw.match(/\((\d+) int\),\((-?\d+) int64\),\((true|false) bool\),\((true|false) bool\),\((-?\d+) int\)\}[^}]*RoundView\)$/)
  if (!head || !tail) throw new Error('round')
  return { number: Number(head[1]), title: head[2], text: head[3], open: tail[3] === 'true', choices: choices.filter((c) => c.label !== head[2] && c.label !== head[3]) }
}

/** Orgen: show this round's encounter and choices; vote + stamp in one popup. */
export function OrgenPanel({ busy, onGo, fallback, load, again }: { busy: boolean; onGo: (round: number, choice: number) => void; fallback: string; load: () => Promise<string>; again?: boolean }) {
  const [r, err] = useLoad(async () => parseRound(await load()), [])
  if (err) return <a className="btn ghost small" href={fallback} target="_blank" rel="noreferrer">Open Orgen</a>
  if (!r) return <span className="muted small">Loading this round…</span>
  if (!r.open) return <span className="muted small">This round has just ended. <a href={fallback} target="_blank" rel="noreferrer">Open Orgen</a> to roll the dice, then vote.</span>
  return (
    <div className="quick">
      <span className="small"><b>Round {r.number}: {r.title}.</b> {r.text}</span>
      <div className="row">
        {r.choices.map((c) => (
          <button key={c.i} className="btn small" disabled={busy} onClick={() => onGo(r.number, c.i)} title={c.kind}>{c.label}</button>
        ))}
      </div>
      <span className="muted small">{again ? "One vote per round. A new round opens after this one ends." : "Each choice is a vote and a stamp in one click."}</span>
    </div>
  )
}
