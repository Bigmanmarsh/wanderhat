import { useEffect, useState } from 'react'
import { call } from '../chain/adena'
import { APP, TTT, web } from '../chain/config'
import { tttBoard, tttLatest, tttStats } from '../chain/rpc'
import { useLoad } from './ui'

type Run = (label: string, fn: () => Promise<void>, okText: string) => Promise<void>

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const STATE_TEXT: Record<string, string> = {
  'your move': 'Your move. You are X.',
  'you won': 'You beat the AI! 🎉',
  'the AI won': 'The AI won this one.',
  draw: 'A draw. You held the AI off.',
}

/**
 * Tic-tac-toe against XORealm's on-chain AI, played right on the stop card.
 * Each move is one Adena popup (the AI answers in the same transaction).
 * When a game ends, one more popup counts it with our checker, which stamps
 * every tictactoe stamp you've earned.
 */
export default function TicTacToe({ addr, run, busy, live }: { addr: string; run: Run; busy: string; live: boolean }) {
  const store = `wh-ttt-${addr}`
  const counted = `wh-ttt-counted-${addr}`
  const [id, setId] = useState<number | null>(() => Number(localStorage.getItem(store)) || null)
  const [tick, setTick] = useState(0)
  // No saved game: pick up this wallet's newest one from the app, if any.
  useEffect(() => {
    if (id) return
    tttLatest(addr).then((g) => g && setId(g)).catch(() => {})
  }, [addr, id])
  useEffect(() => { if (id) localStorage.setItem(store, String(id)) }, [id, store])
  const [b, bErr] = useLoad(() => (id ? tttBoard(id) : Promise.resolve(null)), [id, tick])
  const [stats] = useLoad(() => tttStats(addr), [addr, tick])
  const isCounted = (g: number) => (localStorage.getItem(counted) ?? '').split(',').includes(String(g))
  const markCounted = (g: number) => localStorage.setItem(counted, [...(localStorage.getItem(counted) ?? '').split(',').filter(Boolean), String(g)].slice(-50).join(','))

  const over = !!b && b.state !== 'your move'
  const win = b && over ? LINES.find((l) => b.board[l[0]] !== '.' && b.board[l[0]] === b.board[l[1]] && b.board[l[1]] === b.board[l[2]]) : undefined

  const record = (g: number) => run('ttt-rec', async () => {
    await call(addr, TTT, 'Record', [String(g)], { gas: 70_000_000 })
    markCounted(g)
    setTick((t) => t + 1)
  }, 'Game counted. Any stamps it earned are on your gnome.')

  const newGame = () => run('ttt', async () => {
    const before = id
    let found: number | null = null
    await call(addr, APP.tictactoe, 'NewGame', [], {
      gas: 15_000_000,
      landed: async () => { const g = await tttLatest(addr); if (g && g !== before) { found = g; return true } return false },
    })
    if (!found) found = await tttLatest(addr)
    if (found) setId(found)
    setTick((t) => t + 1)
  }, 'New game! You are X: pick a square.')

  const move = async (cell: number) => {
    if (!id || !b) return
    const g = id, before = b.moves
    await run('ttt', async () => {
      await call(addr, APP.tictactoe, 'Move', [String(g), String(cell)], {
        gas: 35_000_000, landed: async () => (await tttBoard(g)).moves > before,
      })
      setTick((t) => t + 1)
    }, 'Move played. The AI answered in the same transaction.')
    // The game just ended: count it straight away (one more popup).
    const now = await tttBoard(g).catch(() => null)
    if (now && now.state !== 'your move' && live && !isCounted(g)) await record(g)
  }

  const waiting = busy === 'ttt' || busy === 'ttt-rec'
  return (
    <div className="ttt">
      <div className={`ttt-board ${over ? 'over' : ''}`} role="grid" aria-label="tic-tac-toe board">
        {Array.from({ length: 9 }, (_, i) => {
          const c = b?.board[i] ?? '.'
          return (
            <button key={i} className={`ttt-cell ${c === 'X' ? 'x' : c === 'O' ? 'o' : ''} ${win?.includes(i) ? 'win' : ''}`}
              disabled={!b || over || c !== '.' || !!busy} onClick={() => move(i)} aria-label={`square ${i + 1}${c !== '.' ? `: ${c}` : ''}`}>
              {c === '.' ? '' : c}
            </button>
          )
        })}
      </div>
      <div className="ttt-side">
        <p className="small"><b>{waiting ? 'Waiting for the chain…' : !id ? 'Start a game: you play X, the AI plays O.' : bErr ? 'Could not read the game.' : !b ? 'Loading…' : STATE_TEXT[b.state] ?? b.state}</b></p>
        {(!id || over) && <button className="btn small" disabled={!!busy} onClick={newGame}>{busy === 'ttt' ? 'Waiting…' : id ? 'New game' : 'Start a game'}</button>}
        {id && over && live && !isCounted(id) && (
          <button className="btn ghost small" disabled={!!busy} onClick={() => record(id)}>{busy === 'ttt-rec' ? 'Checking…' : 'Count this game & get stamped'}</button>
        )}
        {stats && <p className="muted small">Counted: {stats.played} {stats.played === 1 ? 'game' : 'games'} · {stats.draws} {stats.draws === 1 ? 'draw' : 'draws'} · {stats.wins} {stats.wins === 1 ? 'win' : 'wins'}</p>}
        <p className="muted small">About 0.03 GNOT in fees per move. {id && <a href={`${web(APP.tictactoe)}:game/${id}`} target="_blank" rel="noreferrer">See the AI's move receipts ↗</a>}</p>
      </div>
    </div>
  )
}
