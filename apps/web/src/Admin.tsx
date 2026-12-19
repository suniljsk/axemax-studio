// Studio admin: manage the showcase projects stored in the API (admin account only).
import { useEffect, useState } from 'react'
import { ArrowLeft, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand } from './Logo'
import { ApiFailure, api } from './session'
import { rules } from './validation'

type Project = { id: number; title: string; slug: string; summary: string; description?: string; technologies: string }
const blank = { title: '', slug: '', summary: '', description: '', technologies: '' }

export default function Admin({ ctx }: { ctx: AppCtx }) {
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [projects, setProjects] = useState<Project[]>([])
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')

  const load = () => api<{ content: Project[] }>('/api/v1/projects?page=0&size=50').then(d => setProjects(d.content ?? [])).catch(() => setProjects([]))
  useEffect(() => { if (token) load() }, [token])

  async function login(e: React.FormEvent) {
    e.preventDefault(); setNotice('')
    const f: Record<string, string> = {}; const em = rules.email(email); if (em) f.email = em; if (!password) f.password = 'Password is required'
    setErrors(f); if (Object.keys(f).length) return
    try { const d = await api<{ accessToken: string }>('/api/v1/auth/login', { method: 'POST', body: { email: email.trim().toLowerCase(), password } }); setToken(d.accessToken); setPassword('') }
    catch (err) { setNotice(err instanceof ApiFailure && (err.status === 401 || err.status === 403) ? 'Wrong admin email or password.' : (err as Error).message) }
  }
  async function saveProject(e: React.FormEvent) {
    e.preventDefault(); setNotice('')
    const f: Record<string, string> = {}
    const checks: Array<[string, string]> = [['title', rules.projectTitle(form.title)], ['slug', rules.slug(form.slug)], ['summary', rules.projectSummary(form.summary)], ['description', rules.longDescription(form.description)], ['technologies', rules.technologies(form.technologies)]]
    for (const [k, m] of checks) if (m) f[k] = m
    setErrors(f); if (Object.keys(f).length) return
    const slug = form.slug || form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    try {
      await api(editing == null ? '/api/v1/admin/projects' : `/api/v1/admin/projects/${editing}`, { method: editing == null ? 'POST' : 'PUT', token, body: { ...form, slug, title: form.title.trim(), status: 'PUBLISHED', featured: false } })
      setNotice(editing == null ? 'Project published.' : 'Project updated.'); setForm(blank); setEditing(null); load()
    } catch (err) { setNotice((err as Error).message) }
  }
  async function remove(p: Project) {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return
    try { await api(`/api/v1/admin/projects/${p.id}`, { method: 'DELETE', token }); setNotice('Project deleted.'); load() } catch (err) { setNotice((err as Error).message) }
  }
  const F = (k: keyof typeof blank, label: string, wide = false, area = false) => <label className={`field ${wide ? 'wide' : ''}`}>{label}
    {area ? <textarea rows={4} value={form[k]} aria-invalid={!!errors[k] || undefined} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}/> : <input value={form[k]} aria-invalid={!!errors[k] || undefined} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}/>}
    {errors[k] && <small className="field-error">{errors[k]}</small>}</label>

  return <div className="page admin" style={{ margin: '0 auto' }}>
    <div className="page-head"><Brand href="#/"/><a className="btn btn-ghost btn-sm" href="#/"><ArrowLeft size={15}/> Home</a></div>
    <div className="page-head"><div><h1>Studio admin</h1><p>Manage the showcase projects. Admin account only.</p></div>{token && <button className="btn btn-ghost btn-sm" onClick={() => { setToken(''); setNotice('Signed out.') }}><LogOut size={15}/> Sign out</button>}</div>
    {notice && <div className="status-banner ok" role="status">{notice}</div>}
    {!token ? <form className="card" onSubmit={login} noValidate style={{ maxWidth: 460 }}>
      <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
        <label className="field">Admin email<input type="email" value={email} aria-invalid={!!errors.email || undefined} onChange={e => setEmail(e.target.value)} autoComplete="username"/>{errors.email && <small className="field-error">{errors.email}</small>}</label>
        <label className="field">Password<input type="password" value={password} aria-invalid={!!errors.password || undefined} onChange={e => setPassword(e.target.value)} autoComplete="current-password"/>{errors.password && <small className="field-error">{errors.password}</small>}</label>
      </div>
      <button className="btn btn-primary" style={{ marginTop: 16 }}>Sign in</button>
    </form> : <>
      <form className="card" onSubmit={saveProject} noValidate>
        <h2 style={{ fontSize: 18, marginBottom: 14 }}>{editing == null ? 'New project' : 'Edit project'}</h2>
        <div className="form-grid">{F('title', 'Title')}{F('slug', 'Slug (optional)')}{F('summary', 'Summary (20–320 characters)', true)}{F('description', 'Description (at least 30 characters)', true, true)}{F('technologies', 'Technologies (comma-separated)', true)}</div>
        <div style={{ display: 'flex', gap: 10 }}><button className="btn btn-primary"><Plus size={15}/> {editing == null ? 'Publish project' : 'Save changes'}</button>{editing != null && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setForm(blank) }}>Cancel</button>}</div>
      </form>
      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>Projects ({projects.length})</h2>
      {projects.map(p => <div className="admin-row" key={p.id}><div><b>{p.title}</b><small>{p.technologies}</small></div><div style={{ display: 'flex', gap: 6 }}>
        <button className="icon-btn" aria-label={`Edit ${p.title}`} onClick={() => { setEditing(p.id); setForm({ title: p.title, slug: p.slug, summary: p.summary, description: p.description ?? p.summary, technologies: p.technologies }) }}><Pencil size={15}/></button>
        <button className="icon-btn" style={{ color: 'var(--bad)' }} aria-label={`Delete ${p.title}`} onClick={() => remove(p)}><Trash2 size={15}/></button></div></div>)}
    </>}
  </div>
}
