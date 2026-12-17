import { useEffect, useMemo, useState } from 'react'
import PortfolioBuilder from './PortfolioBuilder'
import AccountAccess from './AccountAccess'
import { apiUrl } from './api'
import { rules } from './validation'
import { projects as portfolioProjects, experience, links, type Project } from './portfolio'
import { ArrowDownRight, ArrowRight, Github, Linkedin, Mail, Menu, X, ExternalLink, Code2, Layers3, Smartphone, Terminal, Sparkles, Sun, Moon, Pencil, Trash2, XCircle, FileText, Download, Briefcase, LogIn, LogOut, UserPlus, CheckCircle2, AlertCircle, UserCircle2 } from 'lucide-react'

const samples = portfolioProjects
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
  const adminErr = (key: string) => adminErrors[key] ? <small className="field-error">{adminErrors[key]}</small> : null
  const runRules = (set: Record<string, () => string>) => { const f: Record<string, string> = {}; for (const [k, r] of Object.entries(set)) { const m = r(); if (m) f[k] = m } setAdminErrors(f); return Object.keys(f).length === 0 }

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
    if (!runRules(loginRules)) { setNotice('Please fix the highlighted fields.'); return }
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
    if (!runRules(adminRules)) { setNotice('Please fix the highlighted fields.'); return }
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
      <section className="gate-copy">
        <div className="eyebrow"><span className="live-dot"/>AxeMax Studio</div>
        <h1>Build a portfolio that <span>opens doors.</span></h1>
        <p className="hero-text">Sign in to create your developer portfolio, save it to your account, and pick up where you left off on any device.</p>
        <ul className="gate-points">
          <li><CheckCircle2 size={18}/> Guided sections for profile, experience and projects</li>
          <li><CheckCircle2 size={18}/> Saved to your account, ready on any device</li>
          <li><CheckCircle2 size={18}/> Live preview and PDF export</li>
        </ul>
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
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot"/>Java backend · Full-stack development</div>
          <h1>Building digital<br/><span>things that matter.</span></h1>
          <p className="hero-text">Hey, I’m Sunil Kumar — a software developer focused on Java, Spring Boot, React, and reliable APIs. I enjoy turning complex problems into clear, useful digital experiences.</p>
          <div className="hero-actions"><a className="button button-primary" href="#work">Explore my work <ArrowRight size={16}/></a><a className="button button-quiet" href="#contact">Let’s connect <ArrowDownRight size={17}/></a></div>
          <div className="hero-meta"><span><i/> Java & Spring Boot</span><span><i/> React & TypeScript</span><span><i/> API-first systems</span></div>
        </div>
        <div className="hero-visual" aria-label="Sunil Kumar profile">
          <article className="profile-card">
            <div className="profile-cover"/>
            <div className="profile-body">
              <div className="profile-avatar">SK</div>
              <h3>Sunil Kumar</h3>
              <p className="profile-headline">Full-stack developer · Java · Spring Boot · React</p>
              <p className="profile-meta">NTT DATA · Incedo · Cloud Halo · TCS</p>
              <div className="profile-stats"><div><b>5+</b><span>Years</span></div><div><b>3</b><span>Domains</span></div><div><b>{projects.length}</b><span>Projects</span></div></div>
              <div className="profile-actions"><a className="button button-primary" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> Connect</a><a className="button button-quiet" href="#contact"><Mail size={16}/> Message</a></div>
            </div>
          </article>
        </div>
      </section>

      <section className="platform-section section-wrap" id="platform">
        <div className="section-heading"><div><div className="eyebrow">How I can help</div><h2>Thoughtful code.<br/><span>Useful outcomes.</span></h2></div><p>From backend services to polished interfaces, I build with clarity, performance, and purpose.</p></div>
        <div className="platform-grid">
          <article className="platform-card"><span className="platform-number">01</span><span className="platform-icon"><FileText size={20}/></span><h3>Backend engineering</h3><p>Design maintainable Java services, REST APIs, authentication flows, and data access with Spring Boot and PostgreSQL.</p><span className="platform-tag">JAVA · SPRING BOOT</span></article>
          <article className="platform-card"><span className="platform-number">02</span><span className="platform-icon"><Layers3 size={20}/></span><h3>Full-stack interfaces</h3><p>Build responsive, accessible interfaces with React and TypeScript, connected to reliable backend APIs.</p><span className="platform-tag">REACT · TYPESCRIPT</span></article>
          <article className="platform-card"><span className="platform-number">03</span><span className="platform-icon"><Download size={20}/></span><h3>Quality that ships</h3><p>Use automated tests, version control, CI/CD, and practical observability to keep delivery predictable.</p><span className="platform-tag">TEST · SHIP · IMPROVE</span></article>
        </div>
      </section>

      {adminOpen && <section className="admin-panel section-wrap">
        <div className="section-heading"><div><div className="eyebrow">Private workspace</div><h2>Studio admin</h2></div><button className="icon-button" onClick={() => {setAdminOpen(false);setNotice('')}}><X/></button></div>
        {!token ? <form className="admin-form" onSubmit={login} noValidate><label>Email<input type="email" {...adminBind('email', loginRules)} value={email} onChange={e=>setEmail(e.target.value)} required/>{adminErr('email')}</label><label>Password<input type="password" {...adminBind('password', loginRules)} value={password} onChange={e=>setPassword(e.target.value)} required/>{adminErr('password')}</label><button className="button button-primary">Sign in <ArrowRight size={15}/></button></form> :
        <form className="admin-form admin-grid" onSubmit={createProject} noValidate><label>Project title<input {...adminBind('title', adminRules)} value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} required/>{adminErr('title')}</label><label>Slug (optional)<input {...adminBind('slug', adminRules)} value={projectSlug} onChange={e=>setProjectSlug(e.target.value)} placeholder="auto-generated"/>{adminErr('slug')}</label><label className="wide">Summary (20–320 characters)<input {...adminBind('summary', adminRules)} value={projectSummary} onChange={e=>setProjectSummary(e.target.value)} required/>{adminErr('summary')}</label><label className="wide">Description (at least 30 characters)<textarea {...adminBind('description', adminRules)} value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} required/>{adminErr('description')}</label><label className="wide">Technologies (comma-separated)<input {...adminBind('technologies', adminRules)} value={projectTech} onChange={e=>setProjectTech(e.target.value)} required/>{adminErr('technologies')}</label><button className="button button-primary">{editingId == null ? 'Publish project' : 'Save changes'} <ArrowRight size={15}/></button>{editingId != null && <button type="button" className="button button-quiet" onClick={resetProjectForm}>Cancel edit <XCircle size={15}/></button>}<button type="button" className="button button-quiet" onClick={()=>{setToken('');setPassword('');setEditingId(null);setNotice('Signed out.')}}>Sign out</button></form>}
        {token && <div className="admin-projects"><div className="admin-list-heading"><div><div className="eyebrow">Content management</div><h3>Manage projects <span>{projects.length}</span></h3></div><button type="button" className="button button-quiet" onClick={resetProjectForm}>New project <ArrowRight size={14}/></button></div><div className="admin-project-list">{projects.map(project => <article className="admin-project-row" key={project.id ?? project.slug}><div className="admin-project-copy"><strong>{project.title}</strong><span>{project.technologies}</span></div><div className="admin-project-actions"><button type="button" className="icon-button" aria-label={`Edit ${project.title}`} title="Edit project" onClick={() => startEditing(project)}><Pencil size={15}/></button><button type="button" className="icon-button danger" aria-label={`Delete ${project.title}`} title="Delete project" onClick={() => deleteProject(project)}><Trash2 size={15}/></button></div></article>)}</div></div>}
        {notice && <p className="form-notice" role="status">{notice}</p>}
      </section>}

      <section className="work-section section-wrap" id="work">
        <div className="section-heading"><div><div className="eyebrow">Selected work</div><h2>Work with <span>purpose.</span></h2></div><p>Enterprise client work and personal builds.</p></div>
        <div className="project-toolbar"><span className="project-count">{String(visible.length).padStart(2,'0')} PROJECTS</span><div className="filters">{categories.slice(0,8).map(c=><button key={c} onClick={()=>setFilter(c)} className={filter===c?'filter active':'filter'}>{c}</button>)}</div></div>
        <div className="project-grid">{visible.map((p,i)=><article className="project-card" key={p.id ?? p.slug}>
          <div className={`project-art art-${i%4}`}><div className="art-topline"><span>{String(i+1).padStart(2,'0')}</span><span className="art-badge">{p.kind==='personal'?'Personal project':p.featured?'Featured · Client':'Client project'}</span></div>
            <span className="art-icon">{[<Briefcase size={34}/>,<Layers3 size={34}/>,<Sparkles size={34}/>,<Code2 size={34}/>][i%4]}</span>
            <span className="project-arrow"><ArrowUpRightIcon/></span>
          </div>
          <div className="project-content"><div className="project-number">{p.company ?? 'Portfolio'}</div><h3>{p.title}</h3><p>{p.summary}</p><div className="tag-list">{p.technologies.split(',').map(t=><span key={t}>{t.trim()}</span>)}</div><div className="project-links">{p.githubUrl&&<a href={p.githubUrl} target="_blank" rel="noreferrer"><Github size={15}/> Source <ExternalLink size={12}/></a>}{p.demoUrl&&<a href={p.demoUrl} target="_blank" rel="noreferrer">Live app <ExternalLink size={12}/></a>}{!p.githubUrl&&!p.demoUrl&&<span className="project-private">Client code · private</span>}</div></div>
        </article>)}</div>
      </section>

      <section className="experience-section section-wrap" id="experience">
        <div className="section-heading"><div><div className="eyebrow">Where I’ve worked</div><h2>Experience across<br/><span>BFSI, insurance and airlines.</span></h2></div><p>5+ years building full-stack products for enterprise clients.</p></div>
        <ol className="timeline">{experience.map((e, i) => <li key={e.company} className="timeline-item"><span className="timeline-dot">{i === 0 ? <Briefcase size={14}/> : null}</span><div><h3>{e.company}</h3><p className="timeline-role">{e.role}</p><p>{e.focus}</p></div></li>)}</ol>
      </section>

      <section className="about-section section-wrap" id="about"><div className="about-left"><div className="eyebrow">A little about me</div><h2>Curious by nature.<br/><span>Engineer by craft.</span></h2></div><div className="about-right"><p className="about-lead">I’m a software developer who enjoys building dependable backend systems and intuitive web experiences.</p><p>My day-to-day interests include Java, Spring Boot, REST API design, relational databases, and connecting services in a maintainable way. I also work with React and TypeScript to understand the product end to end.</p><p>I value readable code, continuous learning, thoughtful collaboration, and solving the actual problem—not adding complexity for its own sake. Across BFSI, insurance and airline projects I’ve worked on both sides of the stack — Spring Boot services, event-driven integrations and React front ends.</p><a className="text-link" href="#stack">Explore my toolkit <ArrowRight size={16}/></a></div></section>

      <section className="stack-section section-wrap" id="stack"><div className="section-heading"><div><div className="eyebrow">Tools of the trade</div><h2>Built with <span>intention.</span></h2></div><p>Reliable foundations for ideas that keep growing.</p></div><div className="skill-grid">{skills.map(({title,items,icon:Icon},i)=><article className="skill-card" key={title}><div className="skill-top"><span className="skill-icon"><Icon size={20}/></span><span>0{i+1}</span></div><h3>{title}</h3><p>{items}</p></article>)}</div><div className="tech-strip">{techs.map(t=><span key={t}>{t}</span>)}</div></section>

      <section className="contact-section section-wrap" id="contact"><div className="contact-panel"><div className="eyebrow"><Sparkles size={13}/> Let’s build something</div><h2>Have a challenge?<br/><span>Let’s talk about it.</span></h2><p>Interested in backend engineering, full-stack projects, or collaboration? I’d be happy to connect.</p><div className="contact-actions"><a className="button button-primary" href="mailto:axemax.hq@gmail.com"><Mail size={16}/> axemax.hq@gmail.com <ArrowRight size={15}/></a><a className="button button-quiet" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn</a><a className="button button-quiet" href={links.github} target="_blank" rel="noreferrer"><Github size={16}/> GitHub</a></div><p className="contact-plain">{links.email}</p></div></section>
    </main>}
    {scrim}{confirmView}{toastView}
    {accountOpen && <AccountAccess onClose={() => { setAccountOpen(false); setPendingBuilder(false) }} onAuthenticated={handleUserAuthenticated} />}
    <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">A<span>M</span></span><span className="brand-name">AXEMAX<span>STUDIO</span></span></a><span>© {new Date().getFullYear()} SUNIL KUMAR · AXEMAX STUDIO</span><div className="footer-links"><button onClick={() => { setAdminOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Studio admin</button><div className="footer-social"><a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17}/></a><a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17}/></a></div></div></footer>
  </div>
}
function ArrowUpRightIcon(){ return <ArrowRight size={17}/> }
