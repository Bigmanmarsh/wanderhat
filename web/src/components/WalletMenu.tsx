import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWallet } from '../wallet'
import { short } from './ui'

/** The green address in the header: click for copy address / my gnome / disconnect. */
export default function WalletMenu() {
  const w = useWallet()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', away); window.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', away); window.removeEventListener('keydown', esc) }
  }, [open])

  if (!w.addr) return null
  const addr = w.addr

  async function copy() {
    try { await navigator.clipboard.writeText(addr) } catch {
      // Older browsers: select-and-copy fallback.
      const t = document.createElement('textarea'); t.value = addr; document.body.appendChild(t); t.select()
      document.execCommand('copy'); t.remove()
    }
    setCopied(true); setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="wm" ref={box}>
      <button className="addr wm-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" title={addr}>
        ● {short(addr)} <span className="wm-caret">▾</span>
      </button>
      {open && (
        <div className="wm-menu" role="menu">
          <p className="wm-label">Connected wallet</p>
          <code className="wm-full">{addr}</code>
          <button role="menuitem" onClick={copy}>{copied ? '✓ Copied' : 'Copy address'}</button>
          <Link role="menuitem" to="/me" onClick={() => setOpen(false)}>My gnome</Link>
          <button role="menuitem" className="wm-out" onClick={() => { w.disconnect(); setOpen(false) }}>Disconnect</button>
          <p className="wm-note">Disconnect makes this site forget your wallet. To fully remove it, remove Wanderhat from Connected apps in Adena's settings.</p>
        </div>
      )}
    </div>
  )
}
