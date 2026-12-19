import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, ChevronDown, Download, ExternalLink, FilePlus2, FolderOpen, Globe, HelpCircle, Home, LayoutDashboard, LayoutTemplate, LogOut, Menu, Moon, MoreVertical, Pencil, PenSquare, Plus, Search, Sun, Trash2, X } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand } from './Logo'
import Paper from './Paper'
import { SECTION_LABELS, TEMPLATES, normalize, overall, progress, type Portfolio, type Section, type TemplateId } from './model'
import { ApiFailure, api, type PortfolioRecord } from './session'
import { demoPortfolio } from './demo'

type Page = 'dashboard' | 'portfolios' | 'templates'
type Item = PortfolioRecord & { doc: Portfolio; pct: number; sections: Record<Section, number> }

export const publicUrl = (slug: string) => `${window.location.origin}${window.location.pathname}#/u/${slug}`
const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hour${s >= 7200 ? 's' : ''} ago`
  const d = Math.floor(s / 86400); return d < 30 ? `${d} day${d > 1 ? 's' : ''} ago` : new Date(iso).toLocaleDateString()
}

export default function Shell({ ctx, page }: { ctx: AppCtx; page: Page }) {
  const [items, setItems] = useState<Item[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  const [nav, setNav] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Item | null>(null)
  const [renaming, setRenaming] = useState<Item | null>(null)

  const wrap = (r: PortfolioRecord): Item => { const doc = normalize(r.data); const sections = progress(doc); return { ...r, doc, sections, pct: overall(sections) } }
  const fail = (e: unknown) => { if (e instanceof ApiFailure && e.status === 401) ctx.sessionExpired(); else ctx.notify('error', e instanceof Error ? e.message : 'Something went wrong.') }

  useEffect(() => {
    let off = false
    api<PortfolioRecord[]>('/api/v1/user/portfolios', { token: ctx.token })
      .then(list => { if (!off) setItems(list.map(wrap)) })
      .catch(e => { if (off) return; if (e instanceof ApiFailure && e.status === 401) ctx.sessionExpired(); else setError(e.message) })
    return () => { off = true }
  }, [ctx.token])
  useEffect(() => { setNav(false) }, [page])
  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => { if (!(e.target as Element).closest('.profile-menu')) setMenu(false) }
    document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close)
  }, [menu])

  async function create(template?: TemplateId, title?: string) {
    setBusy(true)
    try {
      const r = await api<PortfolioRecord>('/api/v1/user/portfolios', { method: 'POST', token: ctx.token, body: { title: title ?? `Portfolio ${(items?.length ?? 0) + 1}`, data: template ? { template } : {} } })
      ctx.go(`#/builder/${r.id}`)
    } catch (e) { fail(e) } finally { setBusy(false) }
  }
  async function remove(it: Item) {
    try { await api(`/api/v1/user/portfolios/${it.id}`, { method: 'DELETE', token: ctx.token }); setItems(l => l?.filter(x => x.id !== it.id) ?? null); ctx.notify('info', `“${it.title}” deleted.`) }
    catch (e) { fail(e) } finally { setConfirmDelete(null) }
  }
  async function rename(it: Item, title: string) {
    try { const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${it.id}`, { method: 'PUT', token: ctx.token, body: { title } }); setItems(l => l?.map(x => x.id === it.id ? wrap(r) : x) ?? null) }
    catch (e) { fail(e) } finally { setRenaming(null) }
  }
  async function download(it: Item) {
    ctx.print(it.doc)
    try { const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${it.id}/download`, { method: 'POST', token: ctx.token }); setItems(l => l?.map(x => x.id === it.id ? wrap(r) : x) ?? null) } catch { /* the count is best-effort */ }
  }
  async function togglePublish(it: Item) {
    try {
      const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${it.id}/${it.published ? 'unpublish' : 'publish'}`, { method: 'POST', token: ctx.token })
      setItems(l => l?.map(x => x.id === it.id ? wrap(r) : x) ?? null)
      ctx.notify(r.published ? 'ok' : 'info', r.published ? 'Published! Your portfolio link is live.' : 'Unpublished. Your link no longer works.')
    } catch (e) {
      if (e instanceof ApiFailure && e.fields) { ctx.notify('error', 'Fill in the missing fields before publishing.'); ctx.go(`#/builder/${it.id}`) } else fail(e)
    }
  }

  const visible = useMemo(() => (items ?? []).filter(i => !query.trim() || i.title.toLowerCase().includes(query.toLowerCase()) || i.doc.name.toLowerCase().includes(query.toLowerCase())), [items, query])
  const actions = { create, remove: (i: Item) => setConfirmDelete(i), rename: (i: Item) => setRenaming(i), download, togglePublish, edit: (i: Item) => ctx.go(`#/builder/${i.id}`) }
  const first = ctx.userName.slice(0, 1).toUpperCase() || 'U'
  const link = (p: Page, icon: JSX.Element, label: string) => <a className={`side-link ${page === p ? 'active' : ''}`} href={`#/${p}`}>{icon}{label}</a>

  return <div className="shell">
    <aside className={`side ${nav ? 'open' : ''}`}>
      <Brand href="#/dashboard"/>
      {link('dashboard', <LayoutDashboard size={18}/>, 'Dashboard')}
      <button className="side-link" onClick={() => items?.length ? ctx.go(`#/builder/${items[0].id}`) : create()}><PenSquare size={18}/>Portfolio Builder</button>
      {link('templates', <LayoutTemplate size={18}/>, 'Templates')}
      {link('portfolios', <FolderOpen size={18}/>, 'My Portfolios')}
      <div className="side-bottom">
        <div className="side-promo"><b>Share your work</b>Publish a portfolio to get a public link you can add to your CV and LinkedIn.</div>
        <a className="side-link" href="#/"><Home size={18}/>Home page</a>
        <a className="side-link" href="mailto:axemax.hq@gmail.com?subject=FolioCraft%20help"><HelpCircle size={18}/>Help &amp; Support</a>
      </div>
    </aside>
    {nav && <div className="side-scrim" onClick={() => setNav(false)} aria-hidden="true"/>}
    <div className="main">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setNav(true)} aria-label="Open menu"><Menu size={18}/></button>
        <label className="search"><Search size={16}/><span className="sr-only">Search portfolios</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search portfolios…" onFocus={() => page === 'templates' && ctx.go('#/portfolios')}/></label>
        <div className="top-right">
          <button className="icon-btn" onClick={ctx.toggleTheme} aria-label={`Switch to ${ctx.theme === 'dark' ? 'light' : 'dark'} theme`}>{ctx.theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
          <div className="profile-menu">
            <button className="profile-btn" onClick={() => setMenu(m => !m)} aria-expanded={menu} aria-label="Account menu"><span className="avatar">{first}</span><ChevronDown size={14}/></button>
            {menu && <div className="pop" role="menu">
              <div className="pop-head"><span className="avatar">{first}</span><span><small>Signed in as</small><b>{ctx.userName}</b></span></div>
              <a role="menuitem" href="#/portfolios"><FolderOpen size={15}/> My portfolios</a>
              <a role="menuitem" href="#/"><Home size={15}/> Home page</a>
              <button role="menuitem" className="danger" onClick={() => { setMenu(false); ctx.signOut() }}><LogOut size={15}/> Sign out</button>
            </div>}
          </div>
        </div>
      </header>
      <div className="page">
        {error ? <div className="card empty"><h3>Couldn't load your portfolios</h3><p>{error}</p><button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button></div>
          : items === null ? <div className="card empty"><p>Loading your portfolios…</p></div>
          : page === 'dashboard' ? <Dashboard items={visible} all={items} busy={busy} a={actions}/>
          : page === 'portfolios' ? <Portfolios items={visible} busy={busy} a={actions} query={query}/>
          : <Templates busy={busy} onUse={(t, name) => create(t, name)}/>}
      </div>
    </div>
    {confirmDelete && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setConfirmDelete(null) }}>
      <section className="modal" role="alertdialog" aria-modal="true" aria-labelledby="del-t">
        <span className="modal-icon" style={{ color: 'var(--bad)', background: 'rgba(242,85,90,.14)' }}><Trash2 size={24}/></span>
        <h3 id="del-t">Delete “{confirmDelete.title}”?</h3>
        <p>This permanently deletes the portfolio{confirmDelete.published ? ' and takes its public link offline' : ''}. This can't be undone.</p>
        <div className="modal-actions"><button className="btn btn-ghost" autoFocus onClick={() => setConfirmDelete(null)}>Cancel</button><button className="btn btn-primary" style={{ background: 'var(--bad)', boxShadow: 'none' }} onClick={() => remove(confirmDelete)}><Trash2 size={16}/> Delete</button></div>
      </section>
    </div>}
    {renaming && <RenameDialog item={renaming} onCancel={() => setRenaming(null)} onSave={t => rename(renaming, t)}/>}
  </div>
}

type Actions = { create: (t?: TemplateId) => void; remove: (i: Item) => void; rename: (i: Item) => void; download: (i: Item) => void; togglePublish: (i: Item) => void; edit: (i: Item) => void }

function Dashboard({ items, all, busy, a }: { items: Item[]; all: Item[]; busy: boolean; a: Actions }) {
  const downloads = all.reduce((n, i) => n + i.downloads, 0)
  const published = all.filter(i => i.published).length
  const avg = all.length ? Math.round(all.reduce((n, i) => n + i.pct, 0) / all.length) : 0
  const latest = all[0]
  return <>
    <div className="page-head"><div><h1>Dashboard</h1><p>Manage your portfolios and track your progress</p></div>
      <button className="btn btn-primary" disabled={busy} onClick={() => a.create()}><Plus size={17}/> Create New Portfolio</button></div>
    <div className="stats">
      <div className="stat"><span className="stat-ico"><FolderOpen size={20}/></span><b>{all.length}</b><span>Total Portfolios</span></div>
      <div className="stat"><span className="stat-ico green"><Download size={20}/></span><b>{downloads}</b><span>Downloads</span></div>
      <div className="stat"><span className="stat-ico amber"><Globe size={20}/></span><b>{published}</b><span>Published</span></div>
      <div className="stat ring-stat"><div className="ring" style={{ ['--p' as string]: avg }}><span>{avg}%</span></div><div><b style={{ fontSize: 22 }}>Complete</b><br/><span>Average across portfolios</span></div></div>
    </div>
    <div className="dash-grid">
      <section className="card">
        <div className="panel-title"><h2>Your Recent Portfolios</h2>{all.length > 3 && <a href="#/portfolios">View all →</a>}</div>
        {items.length ? items.slice(0, 5).map(i => <Row key={i.id} i={i} a={a}/>) : <Empty onCreate={() => a.create()} busy={busy}/>}
      </section>
      <section className="card completion-card">
        <div className="panel-title"><h2>Portfolio Completion</h2></div>
        {latest ? <>
          <div className={`ring big ${latest.pct === 100 ? 'ok' : ''}`} style={{ ['--p' as string]: latest.pct }}><span>{latest.pct}%</span></div>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: '12px 0 0' }}>{latest.title}</p>
          <ul className="check-list" style={{ textAlign: 'left' }}>{(Object.keys(SECTION_LABELS) as Section[]).map(k => <li key={k}><span className={`dot ${latest.sections[k] === 100 ? 'done' : ''}`}>{latest.sections[k] === 100 && '✓'}</span>{SECTION_LABELS[k]}<em>{latest.sections[k]}%</em></li>)}</ul>
          {latest.pct < 100 && <button className="btn btn-soft" style={{ width: '100%', marginTop: 16 }} onClick={() => a.edit(latest)}><Pencil size={15}/> Continue editing</button>}
        </> : <p style={{ color: 'var(--muted)' }}>Create a portfolio to see your progress here.</p>}
      </section>
    </div>
  </>
}

function Row({ i, a }: { i: Item; a: Actions }) {
  return <article className="pf-row">
    <div className="pf-thumb" aria-hidden="true"><Paper p={i.doc}/></div>
    <div className="pf-info"><b>{i.title}</b><small><span>Last edited {ago(i.updatedAt)}</span><span>{i.pct}% complete</span>{i.published ? <span className="tag live">● Live</span> : <span className="tag">Draft</span>}</small></div>
    <div className="pf-actions">
      <button className="btn btn-ghost btn-sm" onClick={() => a.edit(i)}>Edit</button>
      <button className="btn btn-primary btn-sm" onClick={() => a.download(i)}>Download</button>
      <Kebab i={i} a={a}/>
    </div>
  </article>
}

function Kebab({ i, a }: { i: Item; a: Actions }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close)
  }, [open])
  const act = (f: () => void) => () => { setOpen(false); f() }
  return <div className="kebab" ref={ref}>
    <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setOpen(o => !o)} aria-label={`More actions for ${i.title}`} aria-expanded={open}><MoreVertical size={16}/></button>
    {open && <div className="pop" role="menu">
      <button role="menuitem" onClick={act(() => a.rename(i))}><Pencil size={15}/> Rename</button>
      {i.published && i.slug && <a role="menuitem" href={`#/u/${i.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={15}/> View public page</a>}
      <button role="menuitem" onClick={act(() => a.togglePublish(i))}><Globe size={15}/> {i.published ? 'Unpublish' : 'Publish'}</button>
      <button role="menuitem" className="danger" onClick={act(() => a.remove(i))}><Trash2 size={15}/> Delete</button>
    </div>}
  </div>
}

function Empty({ onCreate, busy }: { onCreate: () => void; busy: boolean }) {
  return <div className="empty"><span className="stat-ico"><FilePlus2 size={26}/></span><h3>No portfolios yet</h3><p>Create your first portfolio — it takes about 15 minutes.</p><button className="btn btn-primary" disabled={busy} onClick={onCreate}><Plus size={16}/> Create portfolio</button></div>
}

function Portfolios({ items, busy, a, query }: { items: Item[]; busy: boolean; a: Actions; query: string }) {
  return <>
    <div className="page-head"><div><h1>My Portfolios</h1><p>View, edit, download and share your portfolios</p></div>
      <button className="btn btn-primary" disabled={busy} onClick={() => a.create()}><Plus size={17}/> Create New Portfolio</button></div>
    {items.length ? <div className="pf-grid">{items.map(i => <article className="pf-card" key={i.id}>
      <div className="mini" aria-hidden="true"><Paper p={i.doc}/></div>
      <div className="pf-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}><b>{i.title}</b>{i.published ? <span className="tag live">● Live</span> : <span className="tag">Draft</span>}</div>
        <small style={{ color: 'var(--muted)', fontSize: 12 }}>Edited {ago(i.updatedAt)} · {TEMPLATES.find(t => t.id === i.doc.template)?.name} · {i.downloads} download{i.downloads === 1 ? '' : 's'}</small>
        <div className="bar"><b className={i.pct === 100 ? 'full' : ''} style={{ width: `${i.pct}%` }}/></div>
        <div className="pf-actions"><button className="btn btn-ghost btn-sm" onClick={() => a.edit(i)}>Edit</button><button className="btn btn-primary btn-sm" onClick={() => a.download(i)}>Download</button><Kebab i={i} a={a}/></div>
      </div>
    </article>)}</div> : <div className="card">{query ? <div className="empty"><h3>No matches</h3><p>No portfolio matches “{query}”.</p></div> : <Empty onCreate={() => a.create()} busy={busy}/>}</div>}
  </>
}

function Templates({ busy, onUse }: { busy: boolean; onUse: (t: TemplateId, name: string) => void }) {
  return <>
    <div className="page-head"><div><h1>Templates</h1><p>Start a new portfolio from any design. You can switch templates later in the Style step.</p></div></div>
    <div className="tpl-grid">{TEMPLATES.map(t => <figure className="tpl-thumb" key={t.id} style={{ margin: 0 }}>
      <div className="mini"><Paper p={{ ...demoPortfolio, template: t.id }}/></div>
      <figcaption><span>{t.name}<br/><small>{t.blurb}</small></span><button className="btn btn-primary btn-sm" disabled={busy} onClick={() => onUse(t.id, t.name)}><BookOpen size={14}/> Use</button></figcaption>
    </figure>)}</div>
  </>
}

function RenameDialog({ item, onCancel, onSave }: { item: Item; onCancel: () => void; onSave: (t: string) => void }) {
  const [t, setT] = useState(item.title)
  const ok = t.trim().length > 0 && t.trim().length <= 80
  return <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) onCancel() }}>
    <form className="modal" style={{ textAlign: 'left' }} onSubmit={e => { e.preventDefault(); if (ok) onSave(t.trim()) }}>
      <button type="button" className="icon-btn modal-close" onClick={onCancel} aria-label="Close"><X size={16}/></button>
      <h3 style={{ marginTop: 0 }}>Rename portfolio</h3>
      <label className="field">Name<input autoFocus value={t} maxLength={80} onChange={e => setT(e.target.value)} aria-invalid={!ok || undefined}/></label>
      <div className="modal-actions" style={{ justifyContent: 'flex-end', marginTop: 18 }}><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button><button className="btn btn-primary" disabled={!ok}>Save</button></div>
    </form>
  </div>
}
