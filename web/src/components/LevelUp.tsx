import { useEffect, useMemo, useState } from 'react'
import { useLoad } from './ui'
import { gnomeImage } from '../chain/rpc'

// Same rules as gnomeart.LevelFor / LevelName on chain.
export const LEVEL_NAMES = ['Wanderer', 'Regular', 'Veteran', 'Legend of the Tavern']
const NEXT_AT = [3, 7, 13] // stamps needed for level 1, 2, 3

const key = (addr: string) => `wh-level-${addr}`

/**
 * Remembers the last level this browser saw for a wallet. When the chain shows a
 * higher one, it returns the jump so the page can celebrate. The first time a
 * wallet is seen we just remember it (no pop-up for old progress).
 * Add ?levelup=2 to the URL to preview the pop-up.
 */
export function useLevelUp(addr: string | undefined, level: number | undefined) {
  const [jump, setJump] = useState<{ from: number; to: number } | null>(null)
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get('levelup')
    if (demo && /^[1-3]$/.test(demo)) { setJump({ from: +demo - 1, to: +demo }); return }
  }, [])
  useEffect(() => {
    if (!addr || level === undefined) return
    const raw = localStorage.getItem(key(addr))
    const seen = raw === null ? null : Number(raw)
    if (seen !== null && level > seen) setJump({ from: seen, to: level })
    if (seen === null || level > seen) localStorage.setItem(key(addr), String(level))
  }, [addr, level])
  return [jump, () => setJump(null)] as const
}

const COLORS = ['#e9b949', '#5bbf6a', '#4aa3df', '#a46be0', '#c8402f', '#f3e7d3']

export default function LevelUp({ addr, from, to, stamps, onClose }: {
  addr: string; from: number; to: number; stamps: number; onClose: () => void
}) {
  const [shown, setShown] = useState(from)
  useEffect(() => {
    const t = setTimeout(() => setShown(to), 900)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc) }
  }, [to, onClose])

  // Confetti pieces with random direction, spin and colour.
  const bits = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const a = Math.random() * Math.PI * 2
    const d = 160 + Math.random() * 260
    return {
      i, c: COLORS[i % COLORS.length],
      x: Math.cos(a) * d, y: Math.sin(a) * d - 120,
      r: Math.random() * 720 - 360, delay: Math.random() * 0.25, w: 6 + Math.random() * 6,
    }
  }), [])

  const name = LEVEL_NAMES[Math.min(to, 3)]
  const next = NEXT_AT[to]
  const share = `My Wanderhat gnome just reached level ${to}: ${name} 🎩`

  return (
    <div className="lu-back" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Level up to ${name}`}>
      <div className="lu-card" onClick={(e) => e.stopPropagation()}>
        <div className="lu-rays" aria-hidden />
        <div className="lu-confetti" aria-hidden>
          {bits.map((b) => (
            <i key={b.i} style={{
              background: b.c, width: b.w, height: b.w * 0.45, animationDelay: `${0.35 + b.delay}s`,
              ['--x' as string]: `${b.x}px`, ['--y' as string]: `${b.y}px`, ['--r' as string]: `${b.r}deg`,
            }} />
          ))}
        </div>
        <p className="lu-kicker">Level up!</p>
        <div className="lu-gnome"><OwnerGnome addr={addr} /></div>
        <div className="lu-level" aria-live="polite">
          <span className="lu-num" key={shown}>{shown}</span>
        </div>
        <h2 className="lu-name">{name}</h2>
        <p className="muted">
          Your gnome's frame earned a new gold star.{' '}
          {next !== undefined
            ? <>{Math.max(next - stamps, 1)} more stamp{next - stamps === 1 ? '' : 's'} to reach {LEVEL_NAMES[to + 1]}.</>
            : <>That's the top level. You're a legend of the tavern.</>}
        </p>
        <div className="row center-row">
          <a className="btn" target="_blank" rel="noreferrer"
            href={`https://x.com/intent/post?text=${encodeURIComponent(share)}&url=${encodeURIComponent(location.origin + '/g/' + addr)}`}>Share on X</a>
          <button className="btn ghost" onClick={onClose}>Keep wandering</button>
        </div>
      </div>
    </div>
  )
}

/** The owner's gnome picture from the chain; the Wanderhat hat while loading or if there's none yet. */
function OwnerGnome({ addr }: { addr: string }) {
  const [src] = useLoad(() => gnomeImage(addr), [addr])
  return src
    ? <img className="gnome" src={src} alt="your gnome" />
    : <img className="gnome lu-hat" src="/hat.svg" alt="" />
}
