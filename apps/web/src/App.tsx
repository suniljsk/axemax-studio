import { useEffect, useMemo, useState } from 'react'
import PortfolioBuilder from './PortfolioBuilder'
import AccountAccess from './AccountAccess'
import { apiUrl } from './api'
import { isMissing, rules, summaryMessage } from './validation'
import { projects as portfolioProjects, experience, links, type Project } from './portfolio'
import { ArrowDownRight, ArrowRight, Github, Linkedin, Mail, Menu, X, ExternalLink, Code2, Layers3, Smartphone, Terminal, Sparkles, Sun, Moon, Pencil, Trash2, XCircle, FileText, Download, Briefcase, ArrowUpRight, LogIn, LogOut, UserPlus, CheckCircle2, AlertCircle, UserCircle2 } from 'lucide-react'

const samples = portfolioProjects
const photo = { square: `${import.meta.env.BASE_URL}profile.jpg`, portrait: `${import.meta.env.BASE_URL}profile-portrait.jpg` }
const skills = [
  { title: 'Backend engineering', items: 'Java · Spring Boot · REST APIs · JUnit', icon: Code2 },
  { title: 'Frontend development', items: 'React · TypeScript · Responsive UI', icon: Layers3 },
  { title: 'Mobile experiences', items: 'React Native · Expo · API integration', icon: Smartphone },
  { title: 'Engineering workflow', items: 'Git · Docker · CI/CD · Playwright', icon: Terminal },
]
const techs = ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Docker', 'Playwright', 'GitHub Actions']

export default function App() {
  const [projects, setProjects] = useState<Project[]>(samples)
  const [filter, setFilter] = useState('All')
  const [menuOpen, setMenuOpen] = useState(false)
  const [apiStatus, setApiStatus] = useState<'loading' | 'connected' | 'demo'>('loading')
  const [adminOpen, setAdminOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [userToken, setUserToken] = useState(() => sessionStorage.getItem('axemax-user-token') ?? '')
  const [userName, setUserName] = useState(() => sessionStorage.getItem('axemax-user-name') ?? '')
  const [pendingBuilder, setPendingBuilder] = useState(false)
  const [builderOpen, setBuilderOpen] = useState(() => !!sessionStorage.getItem('axemax-user-token'))
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'info' | 'error' } | null>(null)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [gateMode, setGateMode] = useState<'login' | 'register'>('login')
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 4000); return () => clearTimeout(id) }, [toast])
  useEffect(() => { document.body.style.overflow = menuOpen ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [menuOpen])
  const systemTheme = () => (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark') as 'dark' | 'light'
  const storedTheme = () => { try { const v = localStorage.getItem('axemax-theme'); return v === 'light' || v === 'dark' ? v : null } catch { return null } }
  const [theme, setThemeState] = useState<'dark' | 'light'>(() => storedTheme() ?? systemTheme())
  const setTheme = (next: 'dark' | 'light' | ((t: 'dark' | 'light') => 'dark' | 'light')) => setThemeState(cur => { const v = typeof next === 'function' ? next(cur) : next; try { localStorage.setItem('axemax-theme', v) } catch {} return v })
  useEffect(() => { const mq = window.matchMedia?.('(prefers-color-scheme: light)'); if (!mq) return; const on = () => { if (!storedTheme()) setThemeState(systemTheme()) }; mq.addEventListener('change', on); return () => mq.removeEventListener('change', on) }, [])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('admin@axemax.local')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')
  const [route, setRoute] = useState(() => window.location.hash)
  useEffect(() => { const on = () => setRoute(window.location.hash); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  const onBuilderPage = route === '#builder'
  useEffect(() => { requestAnimationFrame(() => { if (route === '#builder') window.scrollTo({ top: 0 }); else if (route) document.getElementById(route.slice(1))?.scrollIntoView() }) }, [route])
  const [projectTitle, setProjectTitle] = useState('')
  const [projectSlug, setProjectSlug] = useState('')
  const [projectSummary, setProjectSummary] = useState('')
  const [projectTech, setProjectTech] = useState('Java, Spring Boot, React')
  const [projectDescription, setProjectDescription] = useState('')
  const [adminErrors, setAdminErrors] = useState<Record<string, string>>({})
  const adminRules: Record<string, () => string> = {
    title: () => rules.projectTitle(projectTitle),
    slug: () => rules.slug(projectSlug),
    summary: () => rules.projectSummary(projectSummary),
    description: () => rules.longDescription(projectDescription),
    technologies: () => rules.technologies(projectTech),
  }
  const loginRules: Record<string, () => string> = { email: () => rules.email(email), password: () => rules.loginPassword(password) }
  const adminBind = (key: string, set: Record<string, () => string>) => ({ 'aria-invalid': !!adminErrors[key] || undefined, onBlur: () => setAdminErrors(e => { const m = set[key]?.() ?? ''; const n = { ...e }; if (m) n[key] = m; else delete n[key]; return n }) })
  const adminErr = (key: string) => adminErrors[key] && !isMissing(adminErrors[key]) ? <small className="field-error">{adminErrors[key]}</small> : null
  const runRules = (set: Record<string, () => string>) => { const f: Record<string, string> = {}; for (const [k, r] of Object.entries(set)) { const m = r(); if (m) f[k] = m } setAdminErrors(f); if (Object.keys(f).length) setNotice(summaryMessage(Object.values(f))); return Object.keys(f).length === 0 }

  useEffect(() => {
    if (window.location.pathname === '/verify-email' && new URLSearchParams(window.location.search).has('token')) setAccountOpen(true)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    fetch(apiUrl('/api/v1/projects?page=0&size=20'))
      .then(r => { if (!r.ok) throw new Error('API not ready'); return r.json() })
      .then(data => { const list = data.content ?? []; if (list.length) setProjects(list); setApiStatus('connected') })
      .catch(() => setApiStatus('demo'))
  }, [])

  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.flatMap(p => p.technologies.split(',').map(t => t.trim()).filter(Boolean))))], [projects])
  const visible = filter === 'All' ? projects : projects.filter(p => p.technologies.toLowerCase().includes(filter.toLowerCase()))

  function requestBuilder() {
    if (userToken) { setBuilderOpen(true); return }
    setPendingBuilder(true)
    setAccountOpen(true)
  }

  function handleUserAuthenticated(accessToken: string, name: string) {
    sessionStorage.setItem('axemax-user-token', accessToken)
    sessionStorage.setItem('axemax-user-name', name)
    setUserToken(accessToken)
    setUserName(name)
    setAccountOpen(false)
    setPendingBuilder(false)
    setMenuOpen(false)
    setBuilderOpen(true)
    window.scrollTo({ top: 0 })
    setToast({ kind: 'ok', text: `Welcome, ${name}! You're signed in.` })
  }

  /** Ask before signing out. */
  function requestSignOut() { setMenuOpen(false); setConfirmSignOut(true) }
  function confirmAndSignOut() {
    setConfirmSignOut(false)
    signOutUser()
    setBuilderOpen(false)
    setGateMode('login')
    window.scrollTo({ top: 0 })
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)
    setToast({ kind: 'info', text: 'You have been signed out.' })
  }

  function signOutUser() {
    sessionStorage.removeItem('axemax-user-token')
    sessionStorage.removeItem('axemax-user-name')
    setUserToken('')
    setUserName('')
  }

  async function login(e: React.FormEvent) {
    e.preventDefault(); setNotice('')
    if (!runRules(loginRules)) return
    try {
      const r = await fetch(apiUrl('/api/v1/auth/login'), { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: email.trim().toLowerCase(), password }) })
      if (!r.ok) throw new Error('Login failed. Check the API and credentials.')
      const data = await r.json(); setToken(data.accessToken); setNotice('Admin session started.')
    } catch (err) { setNotice(err instanceof Error ? err.message : 'Could not log in.') }
  }
  function startEditing(project: Project) {
    if (project.id == null) { setNotice('This sample project is read-only. Connect the API to edit saved projects.'); return }
    setEditingId(project.id); setProjectTitle(project.title); setProjectSlug(project.slug); setProjectSummary(project.summary)
    setProjectDescription(project.description ?? project.summary); setProjectTech(project.technologies); setNotice('Editing project — save your changes when ready.')
    document.querySelector('.admin-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  function resetProjectForm() {
    setEditingId(null); setProjectTitle(''); setProjectSlug(''); setProjectSummary(''); setProjectDescription(''); setProjectTech('Java, Spring Boot, React')
  }
  async function deleteProject(project: Project) {
    if (project.id == null) { setNotice('Sample projects cannot be deleted.'); return }
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return
    try {
      const r = await fetch(apiUrl(`/api/v1/admin/projects/${project.id}`), { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!r.ok) throw new Error('Could not delete project. Check API logs.')
      setProjects(old => old.filter(p => p.id !== project.id)); setNotice('Project deleted.')
      if (editingId === project.id) resetProjectForm()
    } catch (err) { setNotice(err instanceof Error ? err.message : 'Could not delete project.') }
  }
  async function createProject(e: React.FormEvent) {
    e.preventDefault(); setNotice('')
    if (!runRules(adminRules)) return
    const slug = projectSlug || projectTitle.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    try {
      const r = await fetch(apiUrl(editingId == null ? '/api/v1/admin/projects' : `/api/v1/admin/projects/${editingId}`), { method: editingId == null ? 'POST' : 'PUT', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body: JSON.stringify({
        title: projectTitle.trim(), slug, summary: projectSummary.trim(), description: projectDescription.trim(),
        technologies: projectTech.trim(), status:'PUBLISHED', featured:false
      }) })
      if (!r.ok) throw new Error('Could not create project. Check required fields and API logs.')
      const saved = r.status === 204 ? null : await r.json();
      if (editingId == null) { if (saved) setProjects(old => [saved, ...old]); setNotice('Project published.') }
      else { setProjects(old => old.map(p => p.id === editingId ? (saved ?? { ...p, title: projectTitle, slug, summary: projectSummary, description: projectDescription || projectSummary, technologies: projectTech }) : p)); setNotice('Project updated.') }
      resetProjectForm()
    } catch (err) { setNotice(err instanceof Error ? err.message : 'Could not save project.') }
  }

  const toastView = toast && <div className={`toast toast-${toast.kind}`} role="status" aria-live="polite">{toast.kind === 'error' ? <AlertCircle size={18}/> : <CheckCircle2 size={18}/>}<span>{toast.text}</span><button aria-label="Dismiss" onClick={() => setToast(null)}><X size={16}/></button></div>
  const confirmView = confirmSignOut && <div className="confirm-overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setConfirmSignOut(false) }}>
    <section className="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text">
      <span className="confirm-icon"><LogOut size={22}/></span>
      <h3 id="confirm-title">Sign out?</h3>
      <p id="confirm-text">You’re signed in as <b>{userName}</b>. Your saved portfolio stays in your account. Anything you haven’t saved stays only in this browser.</p>
      <div className="confirm-actions"><button className="button button-quiet" autoFocus onClick={() => setConfirmSignOut(false)}>Cancel</button><button className="button button-primary" onClick={confirmAndSignOut}><LogOut size={16}/> Sign out</button></div>
    </section>
  </div>
  const themeButton = <button className="theme-icon-toggle" onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
  const brand = <a className="brand" href="#home" aria-label="AxeMax Studio home" onClick={() => setMenuOpen(false)}><span className="brand-mark">A<span>M</span></span><span className="brand-name">AXEMAX<span>STUDIO</span></span></a>
  const scrim = menuOpen && <div className="nav-scrim" onClick={() => setMenuOpen(false)} aria-hidden="true"/>

  // ---------- Signed out: the sign-in screen comes first ----------
  if (!userToken) return <div className="site-shell" data-theme={theme}>
    <header className="topbar">
      {brand}
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu" aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Account">
        <div className="drawer-head"><span>Menu</span><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        <button className={gateMode === 'login' ? 'nav-item nav-active' : 'nav-item'} onClick={() => { setGateMode('login'); setMenuOpen(false) }}><LogIn size={18}/> Sign in</button>
        <button className={gateMode === 'register' ? 'nav-item nav-active' : 'nav-item'} onClick={() => { setGateMode('register'); setMenuOpen(false) }}><UserPlus size={18}/> Create account</button>
        {themeButton}
      </nav>
    </header>
    {scrim}
    <main className="gate section-wrap">
      <section className="gate-copy rise">
        <p className="status-pill"><span className="pulse-dot"/>AxeMax Studio</p>
        <h1>Your portfolio, <span>built to get hired.</span></h1>
        <p className="hero-text">Sign in to edit your portfolio, save it to your account and export a polished PDF.</p>
        <div className="float-card" aria-hidden="true">
          <div className="float-head"><span className="float-avatar"><img src={photo.square} alt="" width={52} height={52} onError={e => { e.currentTarget.remove() }}/>SK</span><span><b>Sunil Kumar</b><small>Full-stack engineer · Chennai</small></span></div>
          <div className="float-tags"><span>Spring Boot</span><span>React</span><span className="ok">Saved ✓</span></div>
        </div>
      </section>
      <AccountAccess embedded initialMode={gateMode} onModeChange={m => { if (m !== 'verify') setGateMode(m) }} onClose={() => {}} onAuthenticated={handleUserAuthenticated} />
    </main>
    <footer className="footer section-wrap"><span>© {new Date().getFullYear()} SUNIL KUMAR · AXEMAX STUDIO</span><div className="footer-social"><a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17}/></a><a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17}/></a></div></footer>
    {toastView}
  </div>

  // ---------- Signed in: builder first ----------
  if (builderOpen) return <>
    <PortfolioBuilder onClose={() => { setBuilderOpen(false); window.scrollTo({ top: 0 }) }} initialTheme={theme} token={userToken} userName={userName} onSignOut={requestSignOut}
      onSessionExpired={() => { signOutUser(); setBuilderOpen(false); setToast({ kind: 'error', text: 'Your session expired. Please sign in again.' }) }} />
    {confirmView}{toastView}
  </>


  return <div className="site-shell" data-theme={theme}>
    <header className="topbar">
      {brand}
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu" aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
        <div className="drawer-head"><span>Menu</span><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        <div className="drawer-user"><UserCircle2 size={34}/><span><b>{userName}</b><small>Signed in</small></span></div>
        <a onClick={() => setMenuOpen(false)} href="#work">Work</a><a onClick={() => setMenuOpen(false)} href="#experience">Experience</a><a onClick={() => setMenuOpen(false)} href="#about">About</a><a onClick={() => setMenuOpen(false)} href="#contact">Contact</a><button className="nav-item" onClick={() => { setMenuOpen(false); setBuilderOpen(true); window.scrollTo({ top: 0 }) }}>My builder</button>
        <button className="theme-icon-toggle" onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <button className="nav-item nav-signout" onClick={requestSignOut}><LogOut size={17}/> Sign out</button>
      </nav>
    </header>

    {onBuilderPage ? <main>
      <section className="builder-page section-wrap" id="builder-top">
        <a className="text-link back-link" href="#home"><ArrowRight size={15} style={{ transform: 'rotate(180deg)' }}/> Back to portfolio</a>
        <div className="eyebrow">A side project for creators</div>
        <h2>Build your own<br/><span>developer portfolio.</span></h2>
        <p className="hero-text">AxeMax Studio includes a guided portfolio builder with live preview and PDF export. Create a free account to save your work.</p>
        <div className="hero-actions">
          <button className="button button-primary" onClick={requestBuilder}>{userToken ? 'Open the builder' : 'Get started'} <ArrowRight size={16}/></button>
          <button className="button button-quiet" onClick={requestSignOut}><LogOut size={16}/> Sign out · {userName}</button>
        </div>
        <div className="platform-grid builder-features">
          <article className="platform-card"><span className="platform-icon"><Pencil size={20}/></span><h3>Guided sections</h3><p>Profile, projects, skills and experience, one step at a time.</p></article>
          <article className="platform-card"><span className="platform-icon"><Sun size={20}/></span><h3>Live preview</h3><p>See every change instantly in light or dark themes.</p></article>
          <article className="platform-card"><span className="platform-icon"><FileText size={20}/></span><h3>PDF export</h3><p>Download a clean, print-ready version to share or attach.</p></article>
        </div>
        {notice && <p className="form-notice" role="status">{notice}</p>}
      </section>
    </main> : <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy rise">
          <p className="status-pill"><span className="pulse-dot"/>Open to senior full-stack roles</p>
          <h1>I build Java systems <span>that don’t flinch.</span></h1>
          <p className="hero-text">Full-stack engineer with 5+ years shipping Spring Boot services and React front ends for banking, insurance and airline teams.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">See my work <ArrowRight size={18}/></a>
            <a className="button button-quiet" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/> Connect on LinkedIn</a>
          </div>
        </div>
        <aside className="now-card rise" aria-label="Snapshot">
          <figure className="now-photo">
            <img src={photo.portrait} alt="Sunil Kumar" width={720} height={900} onError={e => { e.currentTarget.parentElement!.classList.add('no-photo') }}/>
            <figcaption><b>Sunil Kumar</b><span>Full-stack engineer · Chennai</span></figcaption>
          </figure>
          <div className="now-head"><span>~/sunil/now.yml</span><span className="now-live">● live</span></div>
          <dl className="now-list">
            <div><dt>role:</dt><dd>Senior Software Engineer</dd></div>
            <div><dt>based:</dt><dd>Chennai, India</dd></div>
            <div><dt>core:</dt><dd>Java 17 · Spring Boot · React</dd></div>
            <div><dt>ships:</dt><dd>Kafka · Camunda · AWS</dd></div>
          </dl>
          <div className="now-stats"><div><b>5+</b><span>years</span></div><div><b>3</b><span>domains</span></div><div><b>{experience.length}</b><span>companies</span></div></div>
        </aside>
      </section>

      <section className="logo-strip section-wrap" aria-label="Companies">
        {experience.map(e => <span key={e.company}>{e.company.replace(' Technology Services', '').replace('Tata Consultancy Services', 'TCS')}</span>)}
        <span className="strip-accent">BFSI · Insurance · Airline</span>
      </section>

      {adminOpen && <section className="admin-panel section-wrap">
        <div className="section-heading"><div><div className="eyebrow">Private workspace</div><h2>Studio admin</h2></div><button className="icon-button" onClick={() => {setAdminOpen(false);setNotice('')}}><X/></button></div>
        {!token ? <form className="admin-form" onSubmit={login} noValidate><label>Email<input type="email" {...adminBind('email', loginRules)} value={email} onChange={e=>setEmail(e.target.value)} required/>{adminErr('email')}</label><label>Password<input type="password" {...adminBind('password', loginRules)} value={password} onChange={e=>setPassword(e.target.value)} required/>{adminErr('password')}</label><button className="button button-primary">Sign in <ArrowRight size={15}/></button></form> :
        <form className="admin-form admin-grid" onSubmit={createProject} noValidate><label>Project title<input {...adminBind('title', adminRules)} value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} required/>{adminErr('title')}</label><label>Slug (optional)<input {...adminBind('slug', adminRules)} value={projectSlug} onChange={e=>setProjectSlug(e.target.value)} placeholder="auto-generated"/>{adminErr('slug')}</label><label className="wide">Summary (20–320 characters)<input {...adminBind('summary', adminRules)} value={projectSummary} onChange={e=>setProjectSummary(e.target.value)} required/>{adminErr('summary')}</label><label className="wide">Description (at least 30 characters)<textarea {...adminBind('description', adminRules)} value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} required/>{adminErr('description')}</label><label className="wide">Technologies (comma-separated)<input {...adminBind('technologies', adminRules)} value={projectTech} onChange={e=>setProjectTech(e.target.value)} required/>{adminErr('technologies')}</label><button className="button button-primary">{editingId == null ? 'Publish project' : 'Save changes'} <ArrowRight size={15}/></button>{editingId != null && <button type="button" className="button button-quiet" onClick={resetProjectForm}>Cancel edit <XCircle size={15}/></button>}<button type="button" className="button button-quiet" onClick={()=>{setToken('');setPassword('');setEditingId(null);setNotice('Signed out.')}}>Sign out</button></form>}
        {token && <div className="admin-projects"><div className="admin-list-heading"><div><div className="eyebrow">Content management</div><h3>Manage projects <span>{projects.length}</span></h3></div><button type="button" className="button button-quiet" onClick={resetProjectForm}>New project <ArrowRight size={14}/></button></div><div className="admin-project-list">{projects.map(project => <article className="admin-project-row" key={project.id ?? project.slug}><div className="admin-project-copy"><strong>{project.title}</strong><span>{project.technologies}</span></div><div className="admin-project-actions"><button type="button" className="icon-button" aria-label={`Edit ${project.title}`} title="Edit project" onClick={() => startEditing(project)}><Pencil size={15}/></button><button type="button" className="icon-button danger" aria-label={`Delete ${project.title}`} title="Delete project" onClick={() => deleteProject(project)}><Trash2 size={15}/></button></div></article>)}</div></div>}
        {notice && <p className="form-notice" role="status">{notice}</p>}
      </section>}

      <section className="work-section section-wrap" id="work">
        <div className="section-heading"><h2>Selected work</h2><p>Enterprise platforms I helped build, plus the portfolio you’re looking at.</p></div>
        <div className="bento">{[...projects].sort((a, b) => (b.featured ? 2 : b.kind === 'personal' ? 1 : 0) - (a.featured ? 2 : a.kind === 'personal' ? 1 : 0)).map((p, i) => {
          const tone = p.featured ? 'tile-blue' : p.kind === 'personal' ? 'tile-lime' : 'tile-dark'
          const wide = p.featured ? 'span-4' : p.kind === 'personal' ? 'span-2' : 'span-3'
          return <article className={`tile ${tone} ${wide}`} key={p.id ?? p.slug}>
            <div className="tile-top"><span>{p.company ?? 'Portfolio'}</span>{p.featured && <span className="tile-badge">Featured</span>}{p.kind === 'personal' && <span className="tile-badge">Live</span>}</div>
            <div className="tile-body"><h3>{p.title}</h3><p>{p.summary}</p></div>
            <div className="tile-foot">
              <div className="tag-list">{p.technologies.split(',').slice(0, p.featured ? 6 : 4).map(t => <span key={t}>{t.trim()}</span>)}</div>
              <div className="project-links">{p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={15}/></a>}{p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noreferrer">Live app <ArrowUpRight size={15}/></a>}{!p.githubUrl && !p.demoUrl && <span className="project-private">Client code · private</span>}</div>
            </div>
            <span className="tile-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          </article>
        })}</div>
      </section>

      <section className="experience-section section-wrap" id="experience">
        <div className="section-heading"><h2>Where I’ve shipped</h2><p>5+ years across BFSI, insurance and airline systems.</p></div>
        <ol className="xp-list">{experience.map((e, i) => <li key={e.company}><span className={i === 0 ? 'xp-when now' : 'xp-when'}>{i === 0 ? 'Latest' : String(i + 1).padStart(2, '0')}</span><span className="xp-company">{e.company}</span><span className="xp-role">{e.role} · {e.focus}</span></li>)}</ol>
      </section>

      <section className="stack-section section-wrap" id="stack">
        <div className="section-heading"><h2>The stack</h2><p>Reliable foundations for products that keep growing.</p></div>
        <div className="stack-grid">
          <div className="stack-card"><span>Backend</span><p>Java 17 · Spring Boot · REST · Kafka · Camunda · PostgreSQL</p></div>
          <div className="stack-card"><span>Frontend</span><p>React · TypeScript · Redux Saga · Formik · React Native</p></div>
          <div className="stack-card wide"><span>Delivery</span><p>AWS · Docker · Jenkins · Azure DevOps · GitHub Actions · Playwright</p></div>
        </div>
      </section>

      <section className="contact-band section-wrap" id="contact">
        <div><h2>Got a hard problem?<br/><span>Let’s talk.</span></h2><p>{links.email}</p></div>
        <div className="contact-actions"><a className="button button-ink" href={`mailto:${links.email}`}><Mail size={17}/> Email me</a><a className="button button-outline-ink" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a></div>
      </section>
    </main>}

    {scrim}{confirmView}{toastView}
    {accountOpen && <AccountAccess onClose={() => { setAccountOpen(false); setPendingBuilder(false) }} onAuthenticated={handleUserAuthenticated} />}
    <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">A<span>M</span></span><span className="brand-name">AXEMAX<span>STUDIO</span></span></a><span>© {new Date().getFullYear()} SUNIL KUMAR · AXEMAX STUDIO</span><div className="footer-links"><button onClick={() => { setAdminOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Studio admin</button><div className="footer-social"><a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17}/></a><a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17}/></a></div></div></footer>
  </div>
}
function ArrowUpRightIcon(){ return <ArrowRight size={17}/> }
