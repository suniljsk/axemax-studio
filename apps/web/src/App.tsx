import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, LogOut, X } from 'lucide-react'
import Landing from './Landing'
import AuthPage from './AuthPage'
import Shell from './Shell'
import Builder from './Builder'
import PublicPortfolio from './PublicPortfolio'
import Admin from './Admin'
import Paper from './Paper'
import { clearSession, getSession, saveSession } from './session'
import type { Portfolio } from './model'

export type Theme = 'dark' | 'light'
export type Toast = { kind: 'ok' | 'error' | 'info'; text: string }
export type AppCtx = {
  token: string; userName: string; theme: Theme
  toggleTheme: () => void
  notify: (kind: Toast['kind'], text: string) => void
  go: (hash: string) => void
  signOut: () => void
  sessionExpired: () => void
  print: (p: Portfolio) => void
}

const systemTheme = (): Theme => (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
const storedTheme = (): Theme | null => { try { const v = localStorage.getItem('axemax-theme'); return v === 'light' || v === 'dark' ? v : null } catch { return null } }
const useHash = () => {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => { const on = () => setHash(window.location.hash); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  const [session, setSession] = useState(getSession)
  const [theme, setTheme] = useState<Theme>(() => storedTheme() ?? systemTheme())
  const [toast, setToast] = useState<Toast | null>(null)
  const [confirmOut, setConfirmOut] = useState(false)
  const [printing, setPrinting] = useState<Portfolio | null>(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; document.body.style.background = theme === 'light' ? '#f4f5fb' : '#080919' }, [theme])
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)'); if (!mq) return
    const on = () => { if (!storedTheme()) setTheme(systemTheme()) }
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 4500); return () => clearTimeout(id) }, [toast])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [hash.split('?')[0]])

  // Print one portfolio: render it off-screen, open the print dialog, then remove it.
  useEffect(() => {
    if (!printing) return
    const done = () => setPrinting(null)
    window.addEventListener('afterprint', done, { once: true })
    const id = setTimeout(() => window.print(), 250)
    return () => { clearTimeout(id); window.removeEventListener('afterprint', done) }
  }, [printing])

  const go = useCallback((h: string) => { if (window.location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else window.location.hash = h }, [])
  const notify = useCallback((kind: Toast['kind'], text: string) => setToast({ kind, text }), [])
  const doSignOut = () => { clearSession(); setSession({ token: '', name: '' }); setConfirmOut(false); go('#/'); notify('info', 'You have been signed out.') }
  const ctx: AppCtx = {
    token: session.token, userName: session.name, theme, go, notify,
    toggleTheme: () => setTheme(t => { const v = t === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('axemax-theme', v) } catch { /* ignore */ } return v }),
    signOut: () => setConfirmOut(true),
    sessionExpired: () => { clearSession(); setSession({ token: '', name: '' }); go('#/login'); notify('error', 'Your session expired. Please sign in again.') },
    print: p => setPrinting(p),
  }
  const onAuthenticated = (token: string, name: string, remember: boolean) => {
    saveSession(token, name, remember); setSession({ token, name }); go('#/dashboard'); notify('ok', `Welcome, ${name}! You're signed in.`)
  }

  // ---------- Routes ----------
  const [path] = hash.replace(/^#/, '').split('?')
  const parts = path.split('/').filter(Boolean)
  const signedIn = !!session.token
  let view: JSX.Element
  if (parts[0] === 'u' && parts[1]) view = <PublicPortfolio ctx={ctx} slug={decodeURIComponent(parts[1])}/>
  else if (parts[0] === 'demo') view = <PublicPortfolio ctx={ctx} demo/>
  else if (parts[0] === 'admin') view = <Admin ctx={ctx}/>
  else if (parts[0] === 'login' || parts[0] === 'register') view = signedIn ? <Redirect to="#/dashboard" go={go}/> : <AuthPage ctx={ctx} mode={parts[0]} onAuthenticated={onAuthenticated}/>
  else if (['dashboard', 'portfolios', 'templates'].includes(parts[0])) view = signedIn ? <Shell ctx={ctx} page={parts[0] as 'dashboard' | 'portfolios' | 'templates'}/> : <Redirect to="#/login" go={go}/>
  else if (parts[0] === 'builder' && parts[1]) view = signedIn ? <Builder key={parts[1]} ctx={ctx} id={Number(parts[1])} step={parts[2]}/> : <Redirect to="#/login" go={go}/>
  else view = <Landing ctx={ctx}/>

  return <div className="fc" data-theme={theme}>
    {view}
    {printing && <div className="print-area" aria-hidden="true"><Paper p={printing}/></div>}
    {confirmOut && <div className="overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setConfirmOut(false) }}>
      <section className="modal" role="alertdialog" aria-modal="true" aria-labelledby="so-t">
        <span className="modal-icon"><LogOut size={24}/></span>
        <h3 id="so-t">Sign out?</h3>
        <p>You're signed in as <b>{session.name}</b>. Your portfolios stay saved in your account.</p>
        <div className="modal-actions"><button className="btn btn-ghost" autoFocus onClick={() => setConfirmOut(false)}>Cancel</button><button className="btn btn-primary" onClick={doSignOut}><LogOut size={16}/> Sign out</button></div>
      </section>
    </div>}
    {toast && <div className={`toast toast-${toast.kind}`} role="status" aria-live="polite">
      {toast.kind === 'error' ? <AlertCircle size={18}/> : toast.kind === 'info' ? <Info size={18}/> : <CheckCircle2 size={18}/>}
      <span>{toast.text}</span><button aria-label="Dismiss" onClick={() => setToast(null)}><X size={16}/></button>
    </div>}
  </div>
}

function Redirect({ to, go }: { to: string; go: (h: string) => void }) {
  useEffect(() => { window.location.replace(to) }, [to])
  void go
  return null
}
