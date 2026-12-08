import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { RPC } from '../chain/config'

/** Says so plainly when the public Gno testnet isn't answering, instead of spinning forever. */
export default function ChainBanner() {
  const [down, setDown] = useState(false)
  const onTour = useLocation().pathname === '/tour'
  useEffect(() => {
    let live = true
    let wasDown = false
    const check = async () => {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), 9000)
      const ok = await fetch(`${RPC}/status`, { signal: ctl.signal }).then((r) => r.ok).catch(() => false)
      clearTimeout(t)
      if (!live) return
      // Back after an outage: reload once so every page fetches fresh data.
      if (ok && wasDown) { location.reload(); return }
      wasDown = !ok
      setDown(!ok)
    }
    check()
    const t = setInterval(check, 30000)
    return () => { live = false; clearInterval(t) }
  }, [])
  if (!down) return null
  return (
    <div className="note note-error">
      The Gno.land test network isn't answering right now, so live data and wallet actions can't load. This is the public
      testnet, not Wanderhat; this page refreshes by itself when it's back.{!onTour && <> Meanwhile, <Link to="/tour">take a peek at the game</Link>.</>}
    </div>
  )
}
