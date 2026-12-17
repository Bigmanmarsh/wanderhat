import { useEffect, useState, type ReactNode } from 'react'
import { gnomeImage } from '../chain/rpc'
import { noteError } from '../lastError'

/** Runs an async loader; returns [data, error, reload]. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []): [T | undefined, string, () => void] {
  const [data, setData] = useState<T>()
  const [err, setErr] = useState('')
  const [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    setErr('')
    fn().then((d) => live && setData(d)).catch((e) => { noteError(String(e?.message ?? e)); if (live) setErr(String(e?.message ?? e)) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  return [data, err, () => setN((x) => x + 1)]
}

export function GnomeImg({ addr, size = 240, bump = 0 }: { addr: string; size?: number; bump?: number }) {
  const [src] = useLoad(() => gnomeImage(addr), [addr, bump])
  return src
    ? <img className="gnome" src={src} width={size} height={size} alt="gnome" />
    : <div className="gnome ghost" style={{ width: size, height: size }} />
}

export const short = (a: string) => a.slice(0, 7) + '…' + a.slice(-4)

export function Tier({ t }: { t: string }) {
  return t ? <span className={`tier tier-${t.toLowerCase()}`}>{t}</span> : null
}

export function Note({ kind = 'info', children }: { kind?: 'info' | 'error' | 'ok'; children: ReactNode }) {
  return <div className={`note note-${kind}`}>{children}</div>
}

export function Spinner() { return <span className="spin" aria-label="loading" /> }

export type Msg = { kind: 'ok' | 'error' | 'info'; text: string } | null

/** One wallet action at a time, with a status note. after() runs on success. */
export function useRunner(after?: () => void) {
  const [msg, setMsg] = useState<Msg>(null)
  const [busy, setBusy] = useState('')
  async function run(label: string, fn: () => Promise<void>, okText: string) {
    setBusy(label); setMsg({ kind: 'info', text: 'Confirm in Adena. After you approve, the chain takes a few seconds…' })
    try {
      await fn()
      setMsg(okText ? { kind: 'ok', text: okText } : null)
      after?.()
      // Re-read again shortly: the node can lag a block behind the wallet.
      if (after) { setTimeout(after, 3000); setTimeout(after, 8000) }
    } catch (e) {
      setMsg({ kind: 'error', text: (e as Error).message })
    } finally { setBusy('') }
  }
  return { msg, setMsg, busy, run }
}

export const gnotText = (ugnot: number) => (ugnot / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 })

/** An action message pinned to the bottom of the screen, so it shows wherever the player has scrolled. */
export function Toast({ msg, onClose }: { msg: Msg; onClose: () => void }) {
  if (!msg) return null
  return (
    <div className={`toast toast-${msg.kind}`} role="status" aria-live="polite">
      {msg.kind === 'info' && <span className="spin small-spin" aria-hidden="true" />}
      {msg.kind === 'ok' && <span aria-hidden="true">🎉</span>}
      <span>{msg.text}</span>
      <button className="toast-x" onClick={onClose} aria-label="Close">×</button>
    </div>
  )
}
