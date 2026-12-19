import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Briefcase, Check, ChevronDown, CircleAlert, CircleCheck, Download, Eye, FileText, FolderGit2, GraduationCap, Loader2, LogOut, Moon, Plus, Save, Sparkles, Sun, Trash2, User } from 'lucide-react'
import { apiUrl, offlineMessage, readError } from './api'
import { LogoMark } from './Logo'
import { isMissing, normalizePhone, rules, summaryMessage } from './validation'
import './PortfolioBuilder.css'

type Project = { name: string; description: string; technologies: string; link: string }
type Experience = { role: string; company: string; dates: string; details: string }
type Portfolio = {
  name: string; role: string; email: string; phone: string; location: string; website: string; linkedin: string; github: string
  summary: string; skills: string; education: string; certifications: string; projects: Project[]; experience: Experience[]
}
const initialPortfolio: Portfolio = {
  name: '', role: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '',
  summary: '', skills: '', education: '', certifications: '',
  projects: [{ name: '', description: '', technologies: '', link: '' }],
  experience: [{ role: '', company: '', dates: '', details: '' }],
}
type Errors = Record<string, string>
const profileRules: Record<string, (v: string) => string> = {
  name: rules.fullName, role: rules.title, email: rules.email, phone: rules.phone, location: rules.location,
  website: rules.website, linkedin: rules.linkedin, github: rules.github, summary: rules.summary, skills: rules.skills,
  education: rules.education, certifications: rules.certifications,
}
const experienceRules = { role: rules.jobTitle, company: rules.company, dates: rules.dates, details: rules.experienceDetails }
const projectRules = { name: rules.projectName, description: rules.projectDescription, technologies: rules.technologies, link: rules.projectLink }

/** Same rules as the server; returns a message per invalid field. */
function validate(p: Portfolio): Errors {
  const e: Errors = {}
  for (const [k, rule] of Object.entries(profileRules)) { const m = rule(String(p[k as keyof Portfolio] ?? '')); if (m) e[k] = m }
  if (!p.experience.length) e.experience = 'Add at least one experience entry'
  if (p.experience.length > 15) e.experience = 'Add at most 15 experience entries'
  p.experience.forEach((x, i) => { for (const [k, rule] of Object.entries(experienceRules)) { const m = rule(x[k as keyof Experience]); if (m) e[`experience.${i}.${k}`] = `Experience ${i + 1}: ${m}` } })
  if (!p.projects.length) e.projects = 'Add at least one project'
  if (p.projects.length > 10) e.projects = 'Add at most 10 projects'
  p.projects.forEach((x, i) => { for (const [k, rule] of Object.entries(projectRules)) { const m = rule(x[k as keyof Project]); if (m) e[`projects.${i}.${k}`] = `Project ${i + 1}: ${m}` } })
  return e
}
/** Check one field as the user leaves it. */
function validateOne(p: Portfolio, key: string): string {
  const parts = key.split('.')
  if (parts.length === 1) return profileRules[key]?.(String(p[key as keyof Portfolio] ?? '')) ?? ''
  const [list, idx, field] = parts, i = Number(idx)
  if (list === 'experience') { const m = experienceRules[field as keyof typeof experienceRules]?.(p.experience[i]?.[field as keyof Experience] ?? ''); return m ? `Experience ${i + 1}: ${m}` : '' }
  const m = projectRules[field as keyof typeof projectRules]?.(p.projects[i]?.[field as keyof Project] ?? ''); return m ? `Project ${i + 1}: ${m}` : ''
}
const trimAll = (p: Portfolio): Portfolio => ({
  ...(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as Portfolio),
  projects: p.projects.map(x => ({ name: x.name.trim(), description: x.description.trim(), technologies: x.technologies.trim(), link: x.link.trim() })),
  experience: p.experience.map(x => ({ role: x.role.trim(), company: x.company.trim(), dates: x.dates.trim(), details: x.details.trim() })),
})
const tabFor = (key: string): 'profile' | 'experience' | 'projects' | 'education' =>
  key.startsWith('experience') ? 'experience' : key.startsWith('projects') ? 'projects' : key === 'education' || key === 'certifications' ? 'education' : 'profile'
const storageKey = 'axemax-portfolio-draft-v2'

type Tab = 'profile' | 'experience' | 'projects' | 'education'
type SectionKey = 'profile' | 'skills' | 'experience' | 'projects' | 'education'
/** Share of a section's fields that are filled in and pass the same rules as the server (0–100). */
function sectionProgress(p: Portfolio): Record<SectionKey, number> {
  const pct = (ok: number, total: number) => total ? Math.round((ok / total) * 100) : 0
  const passes = (rule: (v: string) => string, v: string) => !!v.trim() && !rule(v)
  const profileKeys = ['name', 'role', 'email', 'phone', 'location', 'website', 'linkedin', 'github', 'summary'] as const
  const listPct = <T extends Record<string, string>>(items: T[], r: Record<string, (v: string) => string>) => {
    const keys = Object.keys(r); let ok = 0
    items.forEach(it => keys.forEach(k => { if (passes(r[k], it[k] ?? '')) ok++ }))
    return pct(ok, Math.max(items.length, 1) * keys.length)
  }
  return {
    profile: pct(profileKeys.filter(k => passes(profileRules[k], p[k])).length, profileKeys.length),
    skills: passes(profileRules.skills, p.skills) ? 100 : p.skills.trim() ? 50 : 0,
    experience: listPct(p.experience, experienceRules),
    projects: listPct(p.projects, projectRules),
    education: pct([passes(profileRules.education, p.education), passes(profileRules.certifications, p.certifications)].filter(Boolean).length, 2),
  }
}
const sectionLabels: Record<SectionKey, string> = { profile: 'Profile information', skills: 'Skills', experience: 'Experience', projects: 'Projects', education: 'Education' }
const tabProgress = (pr: Record<SectionKey, number>, t: Tab) => t === 'profile' ? Math.round((pr.profile + pr.skills) / 2) : pr[t]

/** Example content shown (muted) in the preview until the user fills a section in. */
const sample = {
  name: 'Your Name', role: 'Full-stack Developer', contact: ['Chennai, India', 'you@example.com', '+91 98765 43210', 'github.com/you'],
  summary: 'Full-stack developer with 5 years of experience building secure, scalable web applications with Java, Spring Boot and React. I enjoy turning complex workflows into simple, reliable products.',
  skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'REST APIs', 'Docker'],
  experience: [{ role: 'Senior Software Engineer', company: 'Acme Technologies', dates: 'Jan 2023 – Present', details: 'Led a team of 4 building a financial workflow platform; cut page load times by 40% and shipped 30+ features.' }],
  projects: [{ name: 'Task Tracker', description: 'A Kanban-style task manager with real-time updates and role-based access.', technologies: 'React · Spring Boot · PostgreSQL', link: 'github.com/you/task-tracker' }],
  education: 'B.E. Computer Science — Anna University, 2020',
}
type SaveState = 'local' | 'saved' | 'saving' | 'unsaved' | 'incomplete' | 'error'

export default function PortfolioBuilder({ onClose, initialTheme = 'dark', token, onSessionExpired, userName, onSignOut }: { onClose: () => void; initialTheme?: 'dark' | 'light'; token?: string; onSessionExpired?: () => void; userName?: string; onSignOut?: () => void }) {
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? { ...initialPortfolio, ...JSON.parse(saved) } : initialPortfolio
    } catch { return initialPortfolio }
  })
  const [theme, setTheme] = useState<'dark' | 'light'>(initialTheme)
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'developer'>('modern')
  const [activeTab, setActiveTab] = useState<Tab>('profile')
  const [saveState, setSaveState] = useState<SaveState>(token ? 'unsaved' : 'local')
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  // JSON of what the account last held; anything different means unsaved changes.
  const lastSaved = useRef<string | null>(null)
  const snapshot = (p: Portfolio, t: string) => JSON.stringify({ ...trimAll(p), template: t })
  const progress = useMemo(() => sectionProgress(portfolio), [portfolio])
  const overall = Math.round(Object.values(progress).reduce((a, b) => a + b, 0) / 5)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  // Empty required fields get a soft highlight; only real format problems turn red and show a short line.
  const err = (key: string) => errors[key] && !isMissing(errors[key]) ? errors[key].replace(/^(Experience|Project) \d+: /, '') : ''
  const inv = (key: string) => ({
    'aria-invalid': (!!errors[key] && !isMissing(errors[key])) || undefined,
    'data-missing': (!!errors[key] && isMissing(errors[key])) || undefined,
    required: true,
    onBlur: () => setErrors(e => { const m = validateOne(portfolio, key); const n = { ...e }; if (m && !isMissing(m)) n[key] = m; else if (!m) delete n[key]; return n }),
  })

  // Load the saved copy from the database when signed in.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetch(apiUrl('/api/v1/user/portfolio'), { headers: { Authorization: `Bearer ${token}` } })
      .then(async r => {
        if (cancelled) return
        if (r.status === 401) { onSessionExpired?.(); return }
        if (r.status === 404) return  // nothing saved yet; auto-save picks it up once valid
        if (!r.ok) throw new Error((await readError(r, 'Could not load your saved portfolio.')).message)
        const data = await r.json() as { portfolio: Portfolio & { template?: typeof template }; updatedAt: string }
        const { template: savedTemplate, ...saved } = data.portfolio
        const loaded = { ...initialPortfolio, ...saved }
        setPortfolio(loaded)
        if (savedTemplate) setTemplate(savedTemplate)
        lastSaved.current = snapshot(loaded, savedTemplate ?? 'modern')
        setSavedAt(new Date(data.updatedAt)); setSaveState('saved')
      })
      .catch(e => !cancelled && setStatus({ kind: 'error', text: e instanceof TypeError ? offlineMessage : e.message }))
    return () => { cancelled = true }
  }, [token])

  async function saveToAccount(silent = false) {
    if (!silent) setStatus(null)
    const found = validate(portfolio)
    if (silent && Object.keys(found).length) { setSaveState('incomplete'); return }
    setErrors(found)
    const keys = Object.keys(found)
    if (keys.length) {
      setSaveState('incomplete')
      setActiveTab(tabFor(keys[0]))
      setStatus({ kind: 'error', text: summaryMessage(Object.values(found)) })
      return
    }
    if (!token) { onSessionExpired?.(); return }
    const snap = snapshot(portfolio, template)
    setSaving(true); setSaveState('saving')
    try {
      const r = await fetch(apiUrl('/api/v1/user/portfolio'), {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...trimAll(portfolio), phone: normalizePhone(portfolio.phone), email: portfolio.email.trim().toLowerCase(), template }),
      })
      if (r.status === 401) { onSessionExpired?.(); return }
      if (!r.ok) {
        const e = await readError(r, 'Could not save your portfolio.')
        if (e.fields) {
          // Server keys look like projects[0].link / experience[0].dateRangeValid; map them onto the builder's keys.
          const mapped = Object.fromEntries(Object.entries(e.fields).map(([k, m]) => [k.replace(/\[(\d+)\]/g, '.$1').replace('dateRangeValid', 'dates'), m]))
          setErrors(mapped); const k = Object.keys(mapped)[0]; if (k) setActiveTab(tabFor(k))
        }
        throw new Error(e.message)
      }
      const data = await r.json() as { updatedAt: string }
      lastSaved.current = snap
      setSavedAt(new Date(data.updatedAt)); setSaveState('saved')
      setStatus(silent ? null : { kind: 'ok', text: 'Portfolio saved to your account.' })
    } catch (e) {
      setSaveState('error')
      setStatus({ kind: 'error', text: e instanceof TypeError ? offlineMessage : e instanceof Error ? e.message : 'Could not save.' })
    } finally { setSaving(false) }
  }

  // Auto-save: a few seconds after the last change, save to the account if everything is valid.
  useEffect(() => {
    if (!token) return
    const snap = snapshot(portfolio, template)
    if (snap === lastSaved.current) { if (saveState !== 'saving') setSaveState('saved'); return }
    setSaveState(Object.keys(validate(portfolio)).length ? 'incomplete' : 'unsaved')
    const timer = setTimeout(() => { if (!saving) saveToAccount(true) }, 2500)
    return () => clearTimeout(timer)
  }, [portfolio, template, token])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(portfolio)) } catch { /* draft only */ }
  }, [portfolio])

  function update<K extends keyof Portfolio>(key: K, value: Portfolio[K]) {
    setPortfolio(current => ({ ...current, [key]: value })); setErrors(e => { if (!e[key as string]) return e; const n = { ...e }; delete n[key as string]; return n })
  }
  function updateProject(index: number, key: keyof Project, value: string) {
    setPortfolio(current => ({ ...current, projects: current.projects.map((project, i) => i === index ? { ...project, [key]: value } : project) })); setErrors(e => { const k = `projects.${index}.${key}`; if (!e[k]) return e; const n = { ...e }; delete n[k]; return n })
  }
  function updateExperience(index: number, key: keyof Experience, value: string) {
    setPortfolio(current => ({ ...current, experience: current.experience.map((item, i) => i === index ? { ...item, [key]: value } : item) })); setErrors(e => { const k = `experience.${index}.${key}`; if (!e[k]) return e; const n = { ...e }; delete n[k]; return n })
  }
  function exportPdf() {
    document.title = (portfolio.name.trim() || 'My') + ' — Portfolio'
    window.print()
  }
  const fields: Array<{ key: keyof Portfolio; label: string; placeholder: string; multiline?: boolean }> = [
    { key: 'name', label: 'Full name', placeholder: 'Your full name' },
    { key: 'role', label: 'Professional title', placeholder: 'e.g. Frontend Developer' },
    { key: 'email', label: 'Email address', placeholder: 'you@example.com' },
    { key: 'phone', label: 'Phone', placeholder: '+91 98765 43210' },
    { key: 'location', label: 'Location', placeholder: 'City, Country' },
    { key: 'website', label: 'Portfolio / website URL', placeholder: 'https://yourname.dev' },
    { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://www.linkedin.com/in/your-name' },
    { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/your-username' },
    { key: 'summary', label: 'Professional summary (50–1000 characters)', placeholder: 'Write a short introduction about your strengths and goals...', multiline: true },
    { key: 'skills', label: 'Skills (at least 3, comma-separated)', placeholder: 'Java, React, SQL, communication...', multiline: true },
  ]
  const stateInfo: Record<SaveState, { icon: JSX.Element; text: string }> = {
    local: { icon: <FileText size={14}/>, text: 'Draft saved in this browser' },
    saved: { icon: <CircleCheck size={14}/>, text: savedAt ? `Saved · ${savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Saved' },
    saving: { icon: <Loader2 size={14} className="spin"/>, text: 'Saving…' },
    unsaved: { icon: <span className="dot"/>, text: 'Unsaved changes' },
    incomplete: { icon: <span className="dot"/>, text: lastSaved.current ? 'Unsaved · fill required fields to auto-save' : 'Not saved yet · fill required fields to auto-save' },
    error: { icon: <CircleAlert size={14}/>, text: 'Not saved · try again' },
  }
  const tabs: Array<{ id: Tab; label: string; icon: JSX.Element }> = [
    { id: 'profile', label: 'Profile', icon: <User size={15}/> },
    { id: 'experience', label: 'Experience', icon: <Briefcase size={15}/> },
    { id: 'projects', label: 'Projects', icon: <FolderGit2 size={15}/> },
    { id: 'education', label: 'Education', icon: <GraduationCap size={15}/> },
  ]
  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => { if (!(e.target as Element).closest('.profile-menu')) setMenuOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [menuOpen])
  const isSaved = saveState === 'saved'
  const initials = (userName || portfolio.name || 'U').trim().slice(0, 1).toUpperCase()
  const show = (value: string, fallback: string) => value.trim() ? value : <span className="is-sample">{fallback}</span>
  const filledExp = portfolio.experience.filter(x => x.role || x.company)
  const filledProj = portfolio.projects.filter(x => x.name || x.description)
  const skillList = portfolio.skills.split(',').map(x => x.trim()).filter(Boolean)
  const contact = [portfolio.location, portfolio.email, portfolio.phone, portfolio.website, portfolio.linkedin, portfolio.github].filter(Boolean)

  return <div className={`builder-shell theme-${theme}`}>
    <header className="builder-topbar no-print">
      <div className="bt-left">
        <div className="builder-brand"><LogoMark size={34}/><strong className="wordmark">folio<span>craft</span></strong></div>
        <button className="builder-back" onClick={onClose}><ArrowLeft size={15}/> Home</button>
      </div>
      <div className="bt-center">
        <span className="bt-title">Portfolio Builder</span>
        <span className={`save-chip state-${saveState}`} role="status" aria-live="polite">{stateInfo[saveState].icon}{stateInfo[saveState].text}</span>
      </div>
      <div className="bt-right">
        <button className="icon-btn" onClick={() => setTheme(v => v === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light preview' : 'Switch to dark preview'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}</button>
        <button className="builder-export builder-pdf" onClick={exportPdf}><Download size={15}/> <span>Download PDF</span></button>
        <button className={`builder-export builder-save ${isSaved ? 'is-saved' : ''}`} onClick={() => saveToAccount()} disabled={saving || isSaved}>{isSaved ? <Check size={15}/> : <Save size={15}/>} <span>{saving ? 'Saving…' : isSaved ? 'Saved' : 'Save'}</span></button>
        {userName && <div className="profile-menu">
          <button className="profile-btn" onClick={() => setMenuOpen(o => !o)} aria-expanded={menuOpen} aria-label="Account menu"><span className="avatar">{initials}</span><ChevronDown size={14}/></button>
          {menuOpen && <div className="profile-pop" role="menu">
            <div className="pp-head"><span className="avatar">{initials}</span><span><small>Signed in as</small><b>{userName}</b></span></div>
            <button role="menuitem" onClick={() => { setMenuOpen(false); onClose() }}><ArrowLeft size={14}/> Back to home</button>
            {onSignOut && <button role="menuitem" className="danger" onClick={() => { setMenuOpen(false); onSignOut() }}><LogOut size={14}/> Sign out</button>}
          </div>}
        </div>}
      </div>
    </header>
    <div className="builder-intro no-print"><div><div className="builder-eyebrow"><Sparkles size={13}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Build a portfolio that<br/><span>opens doors.</span></h1><p>Add your details and watch your portfolio take shape on the right. Your work saves to your account automatically once the required fields are filled in.</p></div>
      <div className="completeness-card">
        <div className="cc-top"><div className="cc-ring" style={{ ['--p' as string]: overall }}><span>{overall}%</span></div><div><strong>Your portfolio is {overall}% complete</strong><small>{overall === 100 ? 'Everything is filled in. Nice work!' : 'Complete each section to stand out.'}</small></div></div>
        <ul>{(Object.keys(sectionLabels) as SectionKey[]).map(k => <li key={k}><span>{sectionLabels[k]}</span><i><b style={{ width: `${progress[k]}%` }} className={progress[k] === 100 ? 'full' : ''}/></i><em>{progress[k]}%</em></li>)}</ul>
      </div>
    </div>
    <main className="builder-workspace">
      <section className="builder-editor no-print"><div className="editor-heading"><div><span className="builder-eyebrow">STEP 01 — YOUR CONTENT</span><h2>Tell your story</h2></div></div>
        {status && <div className={`builder-status ${status.kind}`} role="status">{status.text}</div>}
        <div className="builder-tabs" role="tablist">{tabs.map(t => { const pr = tabProgress(progress, t.id); return <button key={t.id} role="tab" aria-selected={activeTab === t.id} className={activeTab === t.id ? 'selected' : ''} onClick={() => setActiveTab(t.id)}>{t.icon}<span>{t.label}</span>{pr === 100 ? <Check size={13} className="tab-done" aria-label="complete"/> : <small className="tab-pct">{pr}%</small>}</button> })}</div>
        {activeTab === 'profile' && <div className="builder-fields">{fields.map(field => <label key={field.key} className={field.multiline ? 'field-wide' : ''}>{field.label}{field.multiline ? <textarea {...inv(field.key)} value={String(portfolio[field.key])} placeholder={field.placeholder} rows={field.key==='summary'?4:3} onChange={e=>update(field.key,e.target.value as never)}/> : <input {...inv(field.key)} type={field.key==='email'?'email':field.key==='phone'?'tel':['website','linkedin','github'].includes(field.key)?'url':'text'} value={String(portfolio[field.key])} placeholder={field.placeholder} onChange={e=>update(field.key,e.target.value as never)}/>}{err(field.key) && <small className="field-error">{err(field.key)}</small>}</label>)}</div>}
        {activeTab === 'experience' && <div className="builder-repeater">{portfolio.experience.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Experience {index+1}</strong><button aria-label="Remove experience" disabled={portfolio.experience.length===1} onClick={()=>update('experience',portfolio.experience.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Job title<input {...inv(`experience.${index}.role`)} value={item.role} onChange={e=>updateExperience(index,'role',e.target.value)} placeholder="Software Engineer"/>{err(`experience.${index}.role`) && <small className="field-error">{err(`experience.${index}.role`)}</small>}</label><label>Company<input {...inv(`experience.${index}.company`)} value={item.company} onChange={e=>updateExperience(index,'company',e.target.value)} placeholder="Company name"/>{err(`experience.${index}.company`) && <small className="field-error">{err(`experience.${index}.company`)}</small>}</label><label>Dates<input {...inv(`experience.${index}.dates`)} value={item.dates} onChange={e=>updateExperience(index,'dates',e.target.value)} placeholder="Jan 2022 – Present"/>{err(`experience.${index}.dates`) && <small className="field-error">{err(`experience.${index}.dates`)}</small>}</label><label>Key contributions<textarea {...inv(`experience.${index}.details`)} rows={3} value={item.details} onChange={e=>updateExperience(index,'details',e.target.value)} placeholder="What did you build, improve, or achieve?"/>{err(`experience.${index}.details`) && <small className="field-error">{err(`experience.${index}.details`)}</small>}</label></div>)}<button className="add-entry" onClick={()=>update('experience',[...portfolio.experience,{role:'',company:'',dates:'',details:''}])}><Plus size={15}/> Add experience</button></div>}
        {activeTab === 'projects' && <div className="builder-repeater">{portfolio.projects.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Project {index+1}</strong><button aria-label="Remove project" disabled={portfolio.projects.length===1} onClick={()=>update('projects',portfolio.projects.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Project name<input {...inv(`projects.${index}.name`)} value={item.name} onChange={e=>updateProject(index,'name',e.target.value)} placeholder="Project name"/>{err(`projects.${index}.name`) && <small className="field-error">{err(`projects.${index}.name`)}</small>}</label><label>Description<textarea {...inv(`projects.${index}.description`)} rows={3} value={item.description} onChange={e=>updateProject(index,'description',e.target.value)} placeholder="What problem does it solve? What was your contribution?"/>{err(`projects.${index}.description`) && <small className="field-error">{err(`projects.${index}.description`)}</small>}</label><label>Technologies<input {...inv(`projects.${index}.technologies`)} value={item.technologies} onChange={e=>updateProject(index,'technologies',e.target.value)} placeholder="React, Java, PostgreSQL"/>{err(`projects.${index}.technologies`) && <small className="field-error">{err(`projects.${index}.technologies`)}</small>}</label><label>Project URL<input {...inv(`projects.${index}.link`)} value={item.link} onChange={e=>updateProject(index,'link',e.target.value)} placeholder="https://..."/>{err(`projects.${index}.link`) && <small className="field-error">{err(`projects.${index}.link`)}</small>}</label></div>)}<button className="add-entry" onClick={()=>update('projects',[...portfolio.projects,{name:'',description:'',technologies:'',link:''}])}><Plus size={15}/> Add project</button></div>}
        {activeTab === 'education' && <div className="builder-fields"><label className="field-wide">Education<textarea {...inv('education')} rows={5} value={portfolio.education} onChange={e=>update('education',e.target.value)} placeholder="Degree, institution, graduation year"/>{err('education') && <small className="field-error">{err('education')}</small>}</label><label className="field-wide">Certifications and achievements<textarea {...inv('certifications')} rows={5} value={portfolio.certifications} onChange={e=>update('certifications',e.target.value)} placeholder="Certifications, awards, courses, publications"/>{err('certifications') && <small className="field-error">{err('certifications')}</small>}</label><div className="editor-tip"><Sparkles size={16}/><span><strong>Keep it focused.</strong> Lead with the most relevant qualification and achievements for the role you want.</span></div></div>}
        <div className="template-picker"><span className="builder-eyebrow">STEP 02 — CHOOSE A STYLE</span><div className="template-options"><button className={template==='modern'?'chosen':''} onClick={()=>setTemplate('modern')}><span className="template-swatch swatch-modern"><i/><i/><i/></span><strong>Modern</strong><small>Balanced & polished</small></button><button className={template==='minimal'?'chosen':''} onClick={()=>setTemplate('minimal')}><span className="template-swatch swatch-minimal"><i/><i/><i/></span><strong>Minimal</strong><small>Clean & editorial</small></button><button className={template==='developer'?'chosen':''} onClick={()=>setTemplate('developer')}><span className="template-swatch swatch-developer"><i/><i/><i/></span><strong>Developer</strong><small>Technical & bold</small></button></div></div>
        <button className={`builder-export builder-export-wide builder-save ${isSaved ? 'is-saved' : ''}`} onClick={() => saveToAccount()} disabled={saving || isSaved}>{isSaved ? <Check size={16}/> : <Save size={16}/>} {saving ? 'Saving…' : isSaved ? 'Saved to your account' : 'Save portfolio to my account'}</button>
        <button className="builder-export builder-export-wide" onClick={exportPdf}><Download size={16}/> Download portfolio as PDF</button><p className="export-help">Your browser's print dialog will open. Choose <strong>Save as PDF</strong> as the destination.</p>
      </section>
      <section className="builder-preview-area"><div className="preview-toolbar no-print"><span><Eye size={15}/> LIVE PREVIEW</span><span>A4 DOCUMENT · UPDATES AS YOU TYPE</span></div><article className={`portfolio-paper template-${template}`}>
        <div className="paper-header"><div className="paper-monogram">{(portfolio.name.trim().split(/\s+/).map(word=>word[0]).join('').slice(0,2)||'YN').toUpperCase()}</div><div className="paper-title"><h2>{show(portfolio.name, sample.name)}</h2><h3>{show(portfolio.role, sample.role)}</h3><div className="paper-contact">{contact.length ? contact.map((item,i)=><span key={i}>{item}</span>) : sample.contact.map((item,i)=><span key={i} className="is-sample">{item}</span>)}</div></div></div>
        <section className={`paper-section ${portfolio.summary.trim() ? '' : 'sample-only'}`}><h4>PROFILE</h4><p>{show(portfolio.summary, sample.summary)}</p></section>
        <section className={`paper-section ${skillList.length ? '' : 'sample-only'}`}><h4>CORE SKILLS</h4><div className="paper-skills">{(skillList.length ? skillList : sample.skills).map((skill,i)=><span key={i} className={skillList.length ? '' : 'is-sample'}>{skill}</span>)}</div></section>
        <section className={`paper-section ${filledExp.length ? '' : 'sample-only'}`}><h4>EXPERIENCE</h4>{(filledExp.length ? filledExp : sample.experience).map((item,i)=><div className={`paper-entry ${filledExp.length ? '' : 'is-sample'}`} key={i}><div className="paper-entry-head"><strong>{item.role || 'Role'}</strong><span>{item.dates}</span></div><div className="paper-subtitle">{item.company}</div>{item.details && <p>{item.details}</p>}</div>)}</section>
        <section className={`paper-section ${filledProj.length ? '' : 'sample-only'}`}><h4>SELECTED PROJECTS</h4>{(filledProj.length ? filledProj : sample.projects).map((item,i)=><div className={`paper-entry ${filledProj.length ? '' : 'is-sample'}`} key={i}><div className="paper-entry-head"><strong>{item.name || 'Project'}</strong>{item.link && <span>{item.link}</span>}</div>{item.description && <p>{item.description}</p>}{item.technologies && <div className="paper-tech">{item.technologies}</div>}</div>)}</section>
        <section className={`paper-section ${portfolio.education.trim() ? '' : 'sample-only'}`}><h4>EDUCATION</h4><p className="preserve-lines">{show(portfolio.education, sample.education)}</p></section>
        {portfolio.certifications.trim() && <section className="paper-section"><h4>CERTIFICATIONS & ACHIEVEMENTS</h4><p className="preserve-lines">{portfolio.certifications}</p></section>}
        <footer className="paper-footer">CREATED WITH FOLIOCRAFT <span>PORTFOLIO · {new Date().getFullYear()}</span></footer>
      </article><p className="preview-footnote no-print">Faded text is example content. It's replaced as you fill in each section and never appears in your PDF.</p></section>
    </main>
  </div>
}
