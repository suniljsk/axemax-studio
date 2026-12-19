import { ArrowLeft, Moon, ShieldCheck, Sun } from 'lucide-react'
import type { AppCtx } from './App'
import AccountAccess from './AccountAccess'
import { LogoMark, Wordmark } from './Logo'

export default function AuthPage({ ctx, mode, onAuthenticated }: { ctx: AppCtx; mode: 'login' | 'register'; onAuthenticated: (token: string, name: string, remember: boolean) => void }) {
  return <main className="auth-page">
    <div className="auth-shell">
      <aside className="auth-art">
        <a className="auth-back" href="#/"><ArrowLeft size={15}/> Back to home</a>
        <LogoMark size={72}/>
        <span style={{ color: 'var(--text)', marginTop: 6 }}><Wordmark height={58} tagline/></span>
        <p>Create. Customize. Showcase.</p>
        <div className="laptop" aria-hidden="true"><div className="screen"><div style={{ width: '100%' }}><i/><i className="s"/><i/></div></div><div className="base"/></div>
      </aside>
      <AccountAccess embedded initialMode={mode} onClose={() => {}} onAuthenticated={onAuthenticated}
        onModeChange={m => { if (m === 'login' || m === 'register') { const h = `#/${m}`; if (window.location.hash !== h) history.replaceState(null, '', h) } }}/>
    </div>
    <p className="auth-admin" style={{ position: 'fixed', bottom: 14, left: 0, right: 0 }}><ShieldCheck size={13} style={{ verticalAlign: '-2px' }}/> Are you the admin? <a href="#/admin">Admin sign in</a></p>
    <button className="icon-btn" style={{ position: 'fixed', top: 16, right: 16 }} onClick={ctx.toggleTheme} aria-label="Toggle theme">{ctx.theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
  </main>
}
