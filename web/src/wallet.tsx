import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { adena, connect as adenaConnect } from './chain/adena'

type Wallet = { addr: string | null; busy: boolean; error: string; connect: () => Promise<string | null>; disconnect: () => void; installed: boolean }
const Ctx = createContext<Wallet>(null as unknown as Wallet)
const KEY = 'wanderhat.connected'

export function WalletProvider({ children }: { children: ReactNode }) {
  const [addr, setAddr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [installed, setInstalled] = useState(false)

  const connect = useCallback(async () => {
    setBusy(true); setError('')
    try {
      const a = await adenaConnect()
      setAddr(a)
      try { localStorage.setItem(KEY, '1') } catch { /* private mode */ }
      return a
    } catch (e) {
      setError((e as Error).message)
      return null
    } finally { setBusy(false) }
  }, [])

  // Adena has no "disconnect" a site can call, so we forget the wallet here:
  // no address, and no auto-connect next visit, until the user connects again.
  const disconnect = useCallback(() => {
    setAddr(null); setError('')
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    // Adena injects itself a moment after load.
    const t = setTimeout(() => {
      const a = adena()
      setInstalled(!!a)
      let was = false
      try { was = localStorage.getItem(KEY) === '1' } catch { /* ignore */ }
      if (a && was) connect()
      const still = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
      a?.On?.('changedAccount', () => { if (still()) connect() })
      a?.On?.('changedNetwork', () => { if (still()) connect() })
    }, 400)
    return () => clearTimeout(t)
  }, [connect])

  return <Ctx.Provider value={{ addr, busy, error, connect, disconnect, installed }}>{children}</Ctx.Provider>
}

export const useWallet = () => useContext(Ctx)
