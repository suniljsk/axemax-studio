import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_URL, fetchWithTimeout } from './api'
import { normalizePhone } from './validation'

type Toast = { text: string; kind: 'ok' | 'info' | 'error' }
type Session = { token: string; username: string }
export type ApiFailure = Error & { fields?: Record<string, string> }

type Ctx = {
  session: Session | null
  toast: Toast | null
  showToast: (t: Toast) => void
  clearToast: () => void
  signIn: (identifier: string, password: string) => Promise<void>
  register: (b: { username: string; email: string; phoneNumber: string; password: string; confirmPassword: string }) => Promise<{ canSignIn: boolean; message: string }>
  signOut: () => void
}

const AuthContext = createContext<Ctx | null>(null)

// The free API host sleeps when idle; the first request can take about a minute.
const SLOW_MS = 75_000

async function post(path: string, body: unknown) {
  let r: Response
  try {
    r = await fetchWithTimeout(`${API_URL}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, SLOW_MS)
  } catch {
    throw new Error('The server is not reachable right now. Please try again in a minute.')
  }
  const data = await r.json().catch(() => ({})) as Record<string, any>
  if (!r.ok) {
    const e = new Error(data.message ?? data.detail ?? 'Request failed. Please try again.') as ApiFailure
    e.fields = data.fields
    throw e
  }
  return data
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 4000); return () => clearTimeout(id) }, [toast])

  const signIn = useCallback(async (identifier: string, password: string) => {
    const data = await post('/api/v1/auth/user/login', { identifier: identifier.trim(), password })
    const username = data.username ?? identifier.trim()
    setSession({ token: data.accessToken, username })
    setToast({ kind: 'ok', text: `Welcome, ${username}! You're signed in.` })
  }, [])

  const register = useCallback(async (b: { username: string; email: string; phoneNumber: string; password: string; confirmPassword: string }) => {
    const data = await post('/api/v1/auth/user/register', { ...b, username: b.username.trim(), email: b.email.trim().toLowerCase(), phoneNumber: normalizePhone(b.phoneNumber) })
    const canSignIn = data.emailVerificationSent === false
    return { canSignIn, message: data.message ?? (canSignIn ? 'Account created. You can sign in now.' : 'Account created. Verify your email and phone before signing in.') }
  }, [])

  const signOut = useCallback(() => {
    setSession(null)
    setToast({ kind: 'info', text: 'You have been signed out.' })
  }, [])

  const value = useMemo(() => ({ session, toast, showToast: setToast, clearToast: () => setToast(null), signIn, register, signOut }), [session, toast, signIn, register, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
