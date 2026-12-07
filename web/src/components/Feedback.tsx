import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useWallet } from '../wallet'
import { recentErrors } from '../lastError'
import { FEEDBACK } from '../chain/config'

const KINDS = ['Something is broken', 'I got stuck or confused', 'An idea', 'Something else']

function browserName() {
  const ua = navigator.userAgent
  const name = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Brave/.test(ua) ? 'Brave'
    : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'other'
  const device = /Android|iPhone|iPad|Mobile/i.test(ua) ? 'phone' : 'computer'
  return `${name} on a ${device}`
}

/** "Report a problem": a short form, pre-filled with the page, wallet, browser and recent errors. */
export default function Feedback() {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState(KINDS[0])
  const [what, setWhat] = useState('')
  const [copied, setCopied] = useState(false)
  const loc = useLocation()
  const w = useWallet()

  const errors = recentErrors()
  const page = loc.pathname + loc.search
  const report = [
    `Wanderhat report: ${kind}`,
    '',
    `What happened: ${what.trim() || '(not filled in)'}`,
    '',
    `Page: ${location.origin}${page}`,
    `Wallet: ${w.addr ?? 'not connected'}`,
    `Adena installed: ${w.installed ? 'yes' : 'no'}`,
    `Browser: ${browserName()}`,
    `Time: ${new Date().toISOString()}`,
    errors.length ? `Recent errors:\n${errors.map((e) => '- ' + e).join('\n')}` : 'Recent errors: none',
  ].join('\n')

  const ready = what.trim().length >= 5
  const short = what.trim().replace(/\s+/g, ' ').slice(0, 160)
  const xText = `@${FEEDBACK.xHandle} Wanderhat ${kind.toLowerCase()}: ${short} (page ${page})`
  const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(xText)}`
  const ghUrl = FEEDBACK.repo && `https://github.com/${FEEDBACK.repo}/issues/new?title=${encodeURIComponent(`${kind}: ${short.slice(0, 70)}`)}&body=${encodeURIComponent(report)}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(report)
    } catch {
      const t = document.createElement('textarea'); t.value = report; document.body.appendChild(t); t.select()
      document.execCommand('copy'); t.remove()
    }
    setCopied(true); setTimeout(() => setCopied(false), 2500)
  }

  function close() { setOpen(false); setCopied(false) }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button className="fb-open" onClick={() => setOpen(true)} aria-haspopup="dialog">Report a problem</button>
      {open && (
        <div className="fb-back" onClick={close}>
          <div className="fb card" role="dialog" aria-modal="true" aria-labelledby="fb-title" onClick={(e) => e.stopPropagation()}>
            <button className="fb-x" onClick={close} aria-label="Close">×</button>
            <h2 id="fb-title">Report a problem</h2>
            <p className="muted small">Thanks! Tell us what happened. We add the page, your wallet address and your browser for you. Nothing else is collected.</p>
            <div className="fb-kinds">
              {KINDS.map((k) => (
                <label key={k} className={kind === k ? 'on' : ''}>
                  <input type="radio" name="fb-kind" checked={kind === k} onChange={() => setKind(k)} /> {k}
                </label>
              ))}
            </div>
            <label className="fb-what">
              What happened? What did you expect?
              <textarea rows={4} value={what} onChange={(e) => setWhat(e.target.value)} maxLength={1500}
                placeholder="e.g. I pressed Visit on Taproom and it said I hadn't played, but I settled a round 5 minutes ago." autoFocus />
            </label>
            <details className="small muted">
              <summary>See exactly what we'll send</summary>
              <pre className="fb-pre">{report}</pre>
            </details>
            <p className="small muted">Then send it one of these ways{FEEDBACK.repo ? '' : ' (a screenshot helps a lot)'}:</p>
            <div className="row">
              {ghUrl && <a className={`btn small ${ready ? '' : 'off'}`} href={ready ? ghUrl : undefined} target="_blank" rel="noreferrer">Open a GitHub issue</a>}
              <a className={`btn small ${ghUrl ? 'ghost' : ''} ${ready ? '' : 'off'}`} href={ready ? xUrl : undefined} target="_blank" rel="noreferrer">Post it on X to @{FEEDBACK.xHandle}</a>
              <button className="btn ghost small" onClick={copy} disabled={!ready}>{copied ? 'Copied ✓' : 'Copy the full report'}</button>
            </div>
            {!ready && <p className="small muted">Write a few words first.</p>}
            {copied && <p className="small">Now paste it in a DM to @{FEEDBACK.xHandle} on X, or wherever you found Wanderhat.</p>}
          </div>
        </div>
      )}
    </>
  )
}
