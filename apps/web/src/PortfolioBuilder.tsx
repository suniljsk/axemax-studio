import { useEffect, useState } from 'react'
import { ArrowLeft, Download, Eye, FileText, LogOut, Plus, Save, Sparkles, Trash2 } from 'lucide-react'
import { apiUrl, offlineMessage, readError } from './api'
import { normalizePhone, rules } from './validation'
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

export default function PortfolioBuilder({ onClose, initialTheme = 'dark', token, onSessionExpired, userName, onSignOut }: { onClose: () => void; initialTheme?: 'dark' | 'light'; token?: string; onSessionExpired?: () => void; userName?: string; onSignOut?: () => void }) {
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? { ...initialPortfolio, ...JSON.parse(saved) } : initialPortfolio
    } catch { return initialPortfolio }
  })
  const [theme, setTheme] = useState<'dark' | 'light'>(initialTheme)
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'developer'>('modern')
  const [activeTab, setActiveTab] = useState<'profile' | 'experience' | 'projects' | 'education'>('profile')
  const [savedLabel, setSavedLabel] = useState('Draft kept in this browser')
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const err = (key: string) => errors[key]
  const inv = (key: string) => ({
    'aria-invalid': !!errors[key] || undefined, required: true,
    onBlur: () => setErrors(e => { const m = validateOne(portfolio, key); const n = { ...e }; if (m) n[key] = m; else delete n[key]; return n }),
  })

  // Load the saved copy from the database when signed in.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetch(apiUrl('/api/v1/user/portfolio'), { headers: { Authorization: `Bearer ${token}` } })
      .then(async r => {
        if (cancelled) return
        if (r.status === 401) { onSessionExpired?.(); return }
        if (r.status === 404) { setSavedLabel('Not saved to your account yet'); return }
        if (!r.ok) throw new Error((await readError(r, 'Could not load your saved portfolio.')).message)
        const data = await r.json() as { portfolio: Portfolio & { template?: typeof template }; updatedAt: string }
        const { template: savedTemplate, ...saved } = data.portfolio
        setPortfolio({ ...initialPortfolio, ...saved })
        if (savedTemplate) setTemplate(savedTemplate)
        setSavedLabel(`Saved to your account · ${new Date(data.updatedAt).toLocaleString()}`)
      })
      .catch(e => !cancelled && setStatus({ kind: 'error', text: e instanceof TypeError ? offlineMessage : e.message }))
    return () => { cancelled = true }
  }, [token])

  async function saveToAccount() {
    setStatus(null)
    const found = validate(portfolio)
    setErrors(found)
    const keys = Object.keys(found)
    if (keys.length) {
      setActiveTab(tabFor(keys[0]))
      setStatus({ kind: 'error', text: `Please complete ${keys.length} required field${keys.length > 1 ? 's' : ''} before saving.` })
      return
    }
    if (!token) { onSessionExpired?.(); return }
    setSaving(true)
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
      setSavedLabel(`Saved to your account · ${new Date(data.updatedAt).toLocaleString()}`)
      setStatus({ kind: 'ok', text: 'Portfolio saved to your account.' })
    } catch (e) {
      setStatus({ kind: 'error', text: e instanceof TypeError ? offlineMessage : e instanceof Error ? e.message : 'Could not save.' })
    } finally { setSaving(false) }
  }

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
  return <div className={`builder-shell theme-${theme}`}>
    <header className="builder-topbar no-print"><button className="builder-back" onClick={onClose}><ArrowLeft size={16}/> Home</button><div className="builder-brand"><span className="builder-brand-mark">A<span>M</span></span><span><strong>AXEMAX</strong><small>PORTFOLIO BUILDER</small></span></div><div className="builder-top-actions">{userName && <span className="builder-user">Signed in as <b>{userName}</b></span>}<span className="save-indicator">● {savedLabel}</span><button className="builder-theme" onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Light preview' : 'Dark preview'}</button><button className="builder-export" onClick={exportPdf}><Download size={15}/> Download PDF</button><button className="builder-export builder-save" onClick={saveToAccount} disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save to account'}</button>{onSignOut && <button className="builder-theme builder-signout" onClick={onSignOut}><LogOut size={15}/> Sign out</button>}</div></header>
    <div className="builder-intro no-print"><div><div className="builder-eyebrow"><Sparkles size={13}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Build a portfolio that<br/><span>opens doors.</span></h1><p>Add your details, preview your story, and export a polished portfolio PDF. All fields are required. Save to your account to keep it and load it on any device.</p></div><div className="builder-step-note"><FileText size={22}/><span><strong>Made for your next opportunity</strong><small>Recruiters · Clients · Collaborators</small></span></div></div>
    <main className="builder-workspace">
      <section className="builder-editor no-print"><div className="editor-heading"><div><span className="builder-eyebrow">STEP 01 — YOUR CONTENT</span><h2>Tell your story</h2></div><span className="completion-pill">{[portfolio.name, portfolio.role, portfolio.summary, portfolio.skills].filter(v => v.trim()).length}/4 essentials</span></div>
        {status && <div className={`builder-status ${status.kind}`} role="status">{status.text}</div>}{Object.keys(errors).length > 0 && <ul className="builder-errors">{Object.values(errors).slice(0, 8).map((m, i) => <li key={i}>{m}</li>)}{Object.keys(errors).length > 8 && <li>…and {Object.keys(errors).length - 8} more</li>}</ul>}
        <div className="builder-tabs" role="tablist"><button className={activeTab==='profile'?'selected':''} onClick={()=>setActiveTab('profile')}>Profile</button><button className={activeTab==='experience'?'selected':''} onClick={()=>setActiveTab('experience')}>Experience</button><button className={activeTab==='projects'?'selected':''} onClick={()=>setActiveTab('projects')}>Projects</button><button className={activeTab==='education'?'selected':''} onClick={()=>setActiveTab('education')}>Education</button></div>
        {activeTab === 'profile' && <div className="builder-fields">{fields.map(field => <label key={field.key} className={field.multiline ? 'field-wide' : ''}>{field.label}{field.multiline ? <textarea {...inv(field.key)} value={String(portfolio[field.key])} placeholder={field.placeholder} rows={field.key==='summary'?4:3} onChange={e=>update(field.key,e.target.value as never)}/> : <input {...inv(field.key)} type={field.key==='email'?'email':field.key==='phone'?'tel':['website','linkedin','github'].includes(field.key)?'url':'text'} value={String(portfolio[field.key])} placeholder={field.placeholder} onChange={e=>update(field.key,e.target.value as never)}/>}{err(field.key) && <small className="field-error">{err(field.key)}</small>}</label>)}</div>}
        {activeTab === 'experience' && <div className="builder-repeater">{portfolio.experience.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Experience {index+1}</strong><button aria-label="Remove experience" disabled={portfolio.experience.length===1} onClick={()=>update('experience',portfolio.experience.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Job title<input {...inv(`experience.${index}.role`)} value={item.role} onChange={e=>updateExperience(index,'role',e.target.value)} placeholder="Software Engineer"/>{err(`experience.${index}.role`) && <small className="field-error">{err(`experience.${index}.role`)}</small>}</label><label>Company<input {...inv(`experience.${index}.company`)} value={item.company} onChange={e=>updateExperience(index,'company',e.target.value)} placeholder="Company name"/>{err(`experience.${index}.company`) && <small className="field-error">{err(`experience.${index}.company`)}</small>}</label><label>Dates<input {...inv(`experience.${index}.dates`)} value={item.dates} onChange={e=>updateExperience(index,'dates',e.target.value)} placeholder="Jan 2022 – Present"/>{err(`experience.${index}.dates`) && <small className="field-error">{err(`experience.${index}.dates`)}</small>}</label><label>Key contributions<textarea {...inv(`experience.${index}.details`)} rows={3} value={item.details} onChange={e=>updateExperience(index,'details',e.target.value)} placeholder="What did you build, improve, or achieve?"/>{err(`experience.${index}.details`) && <small className="field-error">{err(`experience.${index}.details`)}</small>}</label></div>)}<button className="add-entry" onClick={()=>update('experience',[...portfolio.experience,{role:'',company:'',dates:'',details:''}])}><Plus size={15}/> Add experience</button></div>}
        {activeTab === 'projects' && <div className="builder-repeater">{portfolio.projects.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Project {index+1}</strong><button aria-label="Remove project" disabled={portfolio.projects.length===1} onClick={()=>update('projects',portfolio.projects.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Project name<input {...inv(`projects.${index}.name`)} value={item.name} onChange={e=>updateProject(index,'name',e.target.value)} placeholder="Project name"/>{err(`projects.${index}.name`) && <small className="field-error">{err(`projects.${index}.name`)}</small>}</label><label>Description<textarea {...inv(`projects.${index}.description`)} rows={3} value={item.description} onChange={e=>updateProject(index,'description',e.target.value)} placeholder="What problem does it solve? What was your contribution?"/>{err(`projects.${index}.description`) && <small className="field-error">{err(`projects.${index}.description`)}</small>}</label><label>Technologies<input {...inv(`projects.${index}.technologies`)} value={item.technologies} onChange={e=>updateProject(index,'technologies',e.target.value)} placeholder="React, Java, PostgreSQL"/>{err(`projects.${index}.technologies`) && <small className="field-error">{err(`projects.${index}.technologies`)}</small>}</label><label>Project URL<input {...inv(`projects.${index}.link`)} value={item.link} onChange={e=>updateProject(index,'link',e.target.value)} placeholder="https://..."/>{err(`projects.${index}.link`) && <small className="field-error">{err(`projects.${index}.link`)}</small>}</label></div>)}<button className="add-entry" onClick={()=>update('projects',[...portfolio.projects,{name:'',description:'',technologies:'',link:''}])}><Plus size={15}/> Add project</button></div>}
        {activeTab === 'education' && <div className="builder-fields"><label className="field-wide">Education<textarea {...inv('education')} rows={5} value={portfolio.education} onChange={e=>update('education',e.target.value)} placeholder="Degree, institution, graduation year"/>{err('education') && <small className="field-error">{err('education')}</small>}</label><label className="field-wide">Certifications and achievements<textarea {...inv('certifications')} rows={5} value={portfolio.certifications} onChange={e=>update('certifications',e.target.value)} placeholder="Certifications, awards, courses, publications"/>{err('certifications') && <small className="field-error">{err('certifications')}</small>}</label><div className="editor-tip"><Sparkles size={16}/><span><strong>Keep it focused.</strong> Lead with the most relevant qualification and achievements for the role you want.</span></div></div>}
        <div className="template-picker"><span className="builder-eyebrow">STEP 02 — CHOOSE A STYLE</span><div className="template-options"><button className={template==='modern'?'chosen':''} onClick={()=>setTemplate('modern')}><span className="template-swatch swatch-modern"><i/><i/><i/></span><strong>Modern</strong><small>Balanced & polished</small></button><button className={template==='minimal'?'chosen':''} onClick={()=>setTemplate('minimal')}><span className="template-swatch swatch-minimal"><i/><i/><i/></span><strong>Minimal</strong><small>Clean & editorial</small></button><button className={template==='developer'?'chosen':''} onClick={()=>setTemplate('developer')}><span className="template-swatch swatch-developer"><i/><i/><i/></span><strong>Developer</strong><small>Technical & bold</small></button></div></div>
        <button className="builder-export builder-export-wide builder-save" onClick={saveToAccount} disabled={saving}><Save size={16}/> {saving ? 'Saving…' : 'Save portfolio to my account'}</button>
        <button className="builder-export builder-export-wide" onClick={exportPdf}><Download size={16}/> Download portfolio as PDF</button><p className="export-help">Your browser's print dialog will open. Choose <strong>Save as PDF</strong> as the destination.</p>
      </section>
      <section className="builder-preview-area"><div className="preview-toolbar no-print"><span><Eye size={15}/> LIVE PREVIEW</span><span>A4 DOCUMENT · UPDATES AS YOU TYPE</span></div><article className={`portfolio-paper template-${template}`}>
        <div className="paper-header"><div className="paper-monogram">{(portfolio.name.trim().split(/\s+/).map(word=>word[0]).join('').slice(0,2)||'AM').toUpperCase()}</div><div className="paper-title"><h2>{portfolio.name || 'Your Name'}</h2><h3>{portfolio.role || 'Your Professional Title'}</h3><div className="paper-contact">{[portfolio.location,portfolio.email,portfolio.phone,portfolio.website,portfolio.linkedin,portfolio.github].filter(Boolean).map((item,i)=><span key={i}>{item}</span>)}</div></div></div>
        <section className="paper-section"><h4>PROFILE</h4><p>{portfolio.summary || 'Add a short professional introduction to tell people what you do and what makes your work valuable.'}</p></section>
        {portfolio.skills.trim() && <section className="paper-section"><h4>CORE SKILLS</h4><div className="paper-skills">{portfolio.skills.split(',').map(s=>s.trim()).filter(Boolean).map((skill,i)=><span key={i}>{skill}</span>)}</div></section>}
        {portfolio.experience.some(x=>x.role||x.company) && <section className="paper-section"><h4>EXPERIENCE</h4>{portfolio.experience.filter(x=>x.role||x.company).map((item,i)=><div className="paper-entry" key={i}><div className="paper-entry-head"><strong>{item.role || 'Role'}</strong><span>{item.dates}</span></div><div className="paper-subtitle">{item.company}</div>{item.details && <p>{item.details}</p>}</div>)}</section>}
        {portfolio.projects.some(x=>x.name||x.description) && <section className="paper-section"><h4>SELECTED PROJECTS</h4>{portfolio.projects.filter(x=>x.name||x.description).map((item,i)=><div className="paper-entry" key={i}><div className="paper-entry-head"><strong>{item.name || 'Project'}</strong>{item.link && <span>{item.link}</span>}</div>{item.description && <p>{item.description}</p>}{item.technologies && <div className="paper-tech">{item.technologies}</div>}</div>)}</section>}
        {portfolio.education.trim() && <section className="paper-section"><h4>EDUCATION</h4><p className="preserve-lines">{portfolio.education}</p></section>}
        {portfolio.certifications.trim() && <section className="paper-section"><h4>CERTIFICATIONS & ACHIEVEMENTS</h4><p className="preserve-lines">{portfolio.certifications}</p></section>}
        <footer className="paper-footer">CREATED WITH AXEMAX STUDIO <span>PORTFOLIO · {new Date().getFullYear()}</span></footer>
      </article><p className="preview-footnote no-print">Preview reflects your current draft. Longer portfolios may span multiple PDF pages.</p></section>
    </main>
  </div>
}
