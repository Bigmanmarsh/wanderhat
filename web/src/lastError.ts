// Remembers the last few errors the site showed, so a bug report can include
// them without the player having to copy anything.

const errs: string[] = []

export function noteError(msg: string) {
  const m = String(msg).slice(0, 300)
  if (!m || errs[errs.length - 1] === m) return
  errs.push(`${new Date().toISOString().slice(11, 19)} ${m}`)
  if (errs.length > 5) errs.shift()
}

export const recentErrors = () => [...errs]

if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => noteError(e.message))
  window.addEventListener('unhandledrejection', (e) => noteError(String((e.reason as Error)?.message ?? e.reason)))
}
