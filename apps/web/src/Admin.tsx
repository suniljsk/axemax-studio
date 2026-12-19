// Admin area: usage dashboard (users, portfolios, downloads) and showcase project management.
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Download, ExternalLink, Eye, EyeOff, FolderOpen, Globe, LogOut, Moon, Pencil, Plus, RefreshCw, Search, Send, ShieldCheck, Sun, Trash2, UserPlus, Users, Activity } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand, LogoMark } from './Logo'
import { ApiFailure, api } from './session'
import { rules } from './validation'

type Project = { id: number; title: string; slug: string; summary: string; description?: string; technologies: string }
type UserRow = { id: number; username: string; email: string; joinedAt: string; portfolios: number; published: number; downloads: number; lastActiveAt: string; publicSlug: string | null; welcomeSent: boolean; welcomeSentAt: string | null }
type Stats = { totals: { users: number; newUsersLast7Days: number; activeUsers: number; portfolios: number; published: number; downloads: number }; signupsLast30Days: { date: string; count: number }[]; users: UserRow[]; emailReady: boolean }
type SendResult = { sent: number; failed: number; failedUsers: string[]; message: string }
const blank = { title: '', slug: '', summary: '', description: '', technologies: '' }
const KEY = 'axemax-admin-token'
const fmt = (iso: string) => iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export default function Admin({ ctx }: { ctx: AppCtx }) {
  const [token, setTokenState] = useState(() => { try { return sessionStorage.getItem(KEY) ?? '' } catch { return '' } })
  const setToken = (t: string) => { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY) } catch { /* ignore */ } setTokenState(t) }
  const [tab, setTab] = useState<'users' | 'projects'>('users')
  const expired = () => { setToken(''); ctx.notify('error', 'Admin session expired. Please sign in again.') }

  return <div className="adm">
    <header className="topbar" style={{ position: 'sticky' }}>
      <Brand href="#/"/>
      <span className="tag" style={{ marginLeft: 4 }}><ShieldCheck size={12}/> Admin</span>
      <div className="top-right">
        <button className="icon-btn" onClick={ctx.toggleTheme} aria-label="Toggle theme">{ctx.theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
        {token ? <button className="btn btn-ghost btn-sm" onClick={() => { setToken(''); ctx.notify('info', 'Signed out of admin.') }}><LogOut size={15}/> Sign out</button>
          : <a className="btn btn-ghost btn-sm" href="#/"><ArrowLeft size={15}/> Home</a>}
      </div>
    </header>
    {!token ? <AdminLogin onToken={setToken}/> : <div className="page" style={{ margin: '0 auto' }}>
      <div className="page-head"><div><h1>Admin dashboard</h1><p>See who's using FolioCraft and manage the showcase projects.</p></div>
        <div className="seg"><button className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}><Users size={14}/> Users &amp; usage</button><button className={tab === 'projects' ? 'on' : ''} onClick={() => setTab('projects')}><FolderOpen size={14}/> Showcase projects</button></div></div>
      {tab === 'users' ? <Usage token={token} onExpired={expired} notify={ctx.notify}/> : <Projects token={token} onExpired={expired}/>}
    </div>}
  </div>
}

function AdminLogin({ onToken }: { onToken: (t: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('')
    const f: Record<string, string> = {}; const em = rules.email(email); if (em) f.email = em; if (!password) f.password = 'Password is required'
    setErrors(f); if (Object.keys(f).length) return
    setBusy(true)
    try { const d = await api<{ accessToken: string }>('/api/v1/auth/login', { method: 'POST', body: { email: email.trim().toLowerCase(), password } }); onToken(d.accessToken) }
    catch (err) { setError(err instanceof ApiFailure && (err.status === 401 || err.status === 403) ? 'Wrong admin email or password.' : (err as Error).message) }
    finally { setBusy(false) }
  }
  return <main className="auth-page" style={{ minHeight: 'calc(100vh - 70px)' }}>
    <form className="card" onSubmit={submit} noValidate style={{ width: 'min(420px,100%)', padding: 32 }}>
      <div style={{ textAlign: 'center', marginBottom: 22 }}><LogoMark size={52}/><h1 style={{ font: '700 24px var(--display)', margin: '12px 0 4px' }}>Admin sign in</h1><p style={{ color: 'var(--muted)', margin: 0, fontSize: 14 }}>For the FolioCraft owner only. Users sign in <a href="#/login" style={{ color: 'var(--accent-2)' }}>here</a>.</p></div>
      {error && <div className="status-banner error" role="alert">{error}</div>}
      <div style={{ display: 'grid', gap: 14 }}>
        <label className="field">Admin email<input type="email" value={email} autoComplete="username" aria-invalid={!!errors.email || undefined} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com"/>{errors.email && <small className="field-error">{errors.email}</small>}</label>
        <label className="field">Password<span style={{ position: 'relative' }}><input type={show ? 'text' : 'password'} value={password} autoComplete="current-password" aria-invalid={!!errors.password || undefined} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 44 }}/><button type="button" className="icon-btn" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: 4, top: 2, border: 0 }}>{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span>{errors.password && <small className="field-error">{errors.password}</small>}</label>
      </div>
      <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 20 }} disabled={busy}><ShieldCheck size={17}/> {busy ? 'Signing in…' : 'Sign in as admin'}</button>
    </form>
  </main>
}

function Usage({ token, onExpired, notify }: { token: string; onExpired: () => void; notify: AppCtx['notify'] }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [sending, setSending] = useState<number | 'all' | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'joined' | 'portfolios' | 'downloads' | 'active'>('joined')
  const load = () => { setError(''); api<Stats>('/api/v1/admin/stats', { token }).then(setStats).catch(e => { if (e instanceof ApiFailure && (e.status === 401 || e.status === 403)) onExpired(); else setError(e.message) }) }
  useEffect(load, [token])
  async function sendWelcome(target: number | 'all') {
    setSending(target)
    try {
      const r = await api<SendResult>(target === 'all' ? '/api/v1/admin/welcome/missed' : `/api/v1/admin/welcome/users/${target}`, { method: 'POST', token })
      notify(r.failed ? 'error' : 'ok', r.message)
      load()
    } catch (e) {
      if (e instanceof ApiFailure && (e.status === 401 || e.status === 403)) onExpired()
      else notify('error', (e as Error).message)
    } finally { setSending(null) }
  }
  const rows = useMemo(() => {
    const list = (stats?.users ?? []).filter(u => !q.trim() || u.username.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))
    const by = { joined: (u: UserRow) => u.joinedAt, portfolios: (u: UserRow) => u.portfolios, downloads: (u: UserRow) => u.downloads, active: (u: UserRow) => u.lastActiveAt }[sort]
    return [...list].sort((a, b) => (by(b) as never) > (by(a) as never) ? 1 : -1)
  }, [stats, q, sort])
  if (error) return <div className="card empty"><h3>Couldn't load usage</h3><p>{error}</p><button className="btn btn-primary" onClick={load}>Try again</button></div>
  if (!stats) return <div className="card empty"><p>Loading usage…</p></div>
  const t = stats.totals
  const missed = stats.users.filter(u => !u.welcomeSent).length
  const max = Math.max(1, ...stats.signupsLast30Days.map(d => d.count))
  const cards = [
    { icon: <Users size={20}/>, v: t.users, l: 'Total users', c: '' },
    { icon: <UserPlus size={20}/>, v: t.newUsersLast7Days, l: 'New in last 7 days', c: 'green' },
    { icon: <Activity size={20}/>, v: t.activeUsers, l: 'Users with a portfolio', c: '' },
    { icon: <FolderOpen size={20}/>, v: t.portfolios, l: 'Portfolios created', c: '' },
    { icon: <Globe size={20}/>, v: t.published, l: 'Published', c: 'amber' },
    { icon: <Download size={20}/>, v: t.downloads, l: 'PDF downloads', c: 'green' },
  ]
  return <>
    <div className="stats" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>{cards.map(c => <div className="stat" key={c.l}><span className={`stat-ico ${c.c}`}>{c.icon}</span><b>{c.v}</b><span>{c.l}</span></div>)}</div>
    <section className="card" style={{ marginBottom: 20 }}>
      <div className="panel-title"><h2>Sign-ups, last 30 days</h2><button onClick={load}><RefreshCw size={14}/> Refresh</button></div>
      <div className="spark" role="img" aria-label={`Sign-ups per day over the last 30 days, ${stats.signupsLast30Days.reduce((a, d) => a + d.count, 0)} in total`}>
        {stats.signupsLast30Days.map(d => <div key={d.date} title={`${fmt(d.date)}: ${d.count} sign-up${d.count === 1 ? '' : 's'}`}><i style={{ height: `${d.count ? Math.max(8, d.count / max * 100) : 2}%` }} className={d.count ? '' : 'zero'}/></div>)}
      </div>
      <div className="spark-axis"><span>{fmt(stats.signupsLast30Days[0]?.date)}</span><span>Today</span></div>
    </section>
    <section className="card" style={{ marginBottom: 20 }}>
      <div className="panel-title" style={{ flexWrap: 'wrap', gap: 10 }}><h2>Welcome emails</h2>
        <button className="btn btn-primary btn-sm" disabled={!stats.emailReady || !missed || sending !== null} onClick={() => sendWelcome('all')}><Send size={14}/> {sending === 'all' ? 'Sending…' : missed ? `Send to ${missed} who missed it` : 'Everyone has it'}</button></div>
      {stats.emailReady
        ? <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>{missed ? `${missed} user${missed === 1 ? " hasn't" : "s haven't"} received the welcome email yet. You can also resend to one person from the table below.` : 'Every user has received the welcome email.'}</p>
        : <div className="status-banner error" role="status" style={{ margin: 0 }}>Email isn't set up yet, so nothing can be sent. Add <b>BREVO_API_KEY</b> in Render → axemax-api → Environment, then refresh this page.</div>}
    </section>
    <section className="card">
      <div className="panel-title" style={{ flexWrap: 'wrap', gap: 10 }}><h2>Users ({stats.users.length})</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="search" style={{ minWidth: 220 }}><Search size={15}/><span className="sr-only">Search users</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name or email…"/></label>
          <select className="input" style={{ width: 'auto', minHeight: 40 }} value={sort} onChange={e => setSort(e.target.value as typeof sort)} aria-label="Sort users">
            <option value="joined">Newest first</option><option value="active">Recently active</option><option value="portfolios">Most portfolios</option><option value="downloads">Most downloads</option>
          </select>
        </div>
      </div>
      {rows.length ? <div className="table-wrap"><table className="tbl">
        <thead><tr><th>User</th><th>Joined</th><th>Last active</th><th className="num">Portfolios</th><th className="num">Published</th><th className="num">Downloads</th><th>Public page</th><th>Welcome email</th></tr></thead>
        <tbody>{rows.map(u => <tr key={u.id}>
          <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>{u.username.slice(0, 1).toUpperCase()}</span><div><b>{u.username}</b><br/><small>{u.email}</small></div></div></td>
          <td>{fmt(u.joinedAt)}</td><td>{fmt(u.lastActiveAt)}</td>
          <td className="num">{u.portfolios}</td><td className="num">{u.published}</td><td className="num">{u.downloads}</td>
          <td>{u.publicSlug ? <a href={`#/u/${u.publicSlug}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-2)', display: 'inline-flex', gap: 4, alignItems: 'center' }}><ExternalLink size={13}/> View</a> : <span style={{ color: 'var(--dim)' }}>—</span>}</td>
          <td><div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            {u.welcomeSent ? <span className="tag" title={u.welcomeSentAt ? `Sent ${fmt(u.welcomeSentAt)}` : 'Sent'} style={{ color: 'var(--ok)' }}><Check size={12}/> Sent</span> : <span className="tag" style={{ color: 'var(--warn)' }}>Not sent</span>}
            <button className="btn btn-ghost btn-sm" disabled={!stats.emailReady || sending !== null} onClick={() => sendWelcome(u.id)} aria-label={`${u.welcomeSent ? 'Resend' : 'Send'} welcome email to ${u.username}`}><Send size={13}/> {sending === u.id ? 'Sending…' : u.welcomeSent ? 'Resend' : 'Send'}</button>
          </div></td>
        </tr>)}</tbody>
      </table></div> : <div className="empty"><p>{q ? `No users match “${q}”.` : 'No users have signed up yet.'}</p></div>}
    </section>
  </>
}

function Projects({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')
  const load = () => api<{ content: Project[] }>('/api/v1/projects?page=0&size=50').then(d => setProjects(d.content ?? [])).catch(() => setProjects([]))
  useEffect(() => { load() }, [])
  const fail = (err: unknown) => { if (err instanceof ApiFailure && (err.status === 401 || err.status === 403)) onExpired(); else setNotice((err as Error).message) }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setNotice('')
    const f: Record<string, string> = {}
    const checks: Array<[string, string]> = [['title', rules.projectTitle(form.title)], ['slug', rules.slug(form.slug)], ['summary', rules.projectSummary(form.summary)], ['description', rules.longDescription(form.description)], ['technologies', rules.technologies(form.technologies)]]
    for (const [k, m] of checks) if (m) f[k] = m
    setErrors(f); if (Object.keys(f).length) return
    const slug = form.slug || form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    try {
      await api(editing == null ? '/api/v1/admin/projects' : `/api/v1/admin/projects/${editing}`, { method: editing == null ? 'POST' : 'PUT', token, body: { ...form, slug, title: form.title.trim(), status: 'PUBLISHED', featured: false } })
      setNotice(editing == null ? 'Project published.' : 'Project updated.'); setForm(blank); setEditing(null); load()
    } catch (err) { fail(err) }
  }
  async function remove(p: Project) {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return
    try { await api(`/api/v1/admin/projects/${p.id}`, { method: 'DELETE', token }); setNotice('Project deleted.'); load() } catch (err) { fail(err) }
  }
  const F = (k: keyof typeof blank, label: string, wide = false, area = false) => <label className={`field ${wide ? 'wide' : ''}`}>{label}
    {area ? <textarea rows={4} value={form[k]} aria-invalid={!!errors[k] || undefined} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}/> : <input value={form[k]} aria-invalid={!!errors[k] || undefined} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}/>}
    {errors[k] && <small className="field-error">{errors[k]}</small>}</label>
  return <div className="admin">
    {notice && <div className="status-banner ok" role="status">{notice}</div>}
    <form className="card" onSubmit={save} noValidate>
      <h2 style={{ fontSize: 18, marginBottom: 14 }}>{editing == null ? 'New showcase project' : 'Edit project'}</h2>
      <div className="form-grid">{F('title', 'Title')}{F('slug', 'Slug (optional)')}{F('summary', 'Summary (20–320 characters)', true)}{F('description', 'Description (at least 30 characters)', true, true)}{F('technologies', 'Technologies (comma-separated)', true)}</div>
      <div style={{ display: 'flex', gap: 10 }}><button className="btn btn-primary"><Plus size={15}/> {editing == null ? 'Publish project' : 'Save changes'}</button>{editing != null && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setForm(blank) }}>Cancel</button>}</div>
    </form>
    <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>Projects ({projects.length})</h2>
    {projects.map(p => <div className="admin-row" key={p.id}><div><b>{p.title}</b><small>{p.technologies}</small></div><div style={{ display: 'flex', gap: 6 }}>
      <button className="icon-btn" aria-label={`Edit ${p.title}`} onClick={() => { setEditing(p.id); setForm({ title: p.title, slug: p.slug, summary: p.summary, description: p.description ?? p.summary, technologies: p.technologies }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Pencil size={15}/></button>
      <button className="icon-btn" style={{ color: 'var(--bad)' }} aria-label={`Delete ${p.title}`} onClick={() => remove(p)}><Trash2 size={15}/></button></div></div>)}
  </div>
}
