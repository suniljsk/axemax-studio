import { useEffect, useState } from 'react'
import { ArrowLeft, Download, Eye, FileText, Plus, Save, Sparkles, Trash2 } from 'lucide-react'
import { apiUrl, offlineMessage, readError } from './api'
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
const URL_RE = /^https?:\/\/\S+$/
const labels: Record<string, string> = {
  name: 'Full name', role: 'Professional title', email: 'Email address', phone: 'Phone', location: 'Location',
  website: 'Website URL', linkedin: 'LinkedIn URL', github: 'GitHub URL', summary: 'Professional summary', skills: 'Skills',
  education: 'Education', certifications: 'Certifications',
}
/** Mirrors the server's rules so problems show before saving. */
function validate(p: Portfolio): Errors {
  const e: Errors = {}
  for (const k of Object.keys(labels) as (keyof Portfolio)[]) if (!String(p[k]).trim()) e[k] = `${labels[k]} is required`
  if (p.email.trim() && !/^\S+@\S+\.\S+$/.test(p.email.trim())) e.email = 'Enter a valid email address'
  if (p.phone.trim() && !/^\+?[0-9 ()-]{7,20}$/.test(p.phone.trim())) e.phone = 'Enter a valid phone number'
  for (const k of ['website', 'linkedin', 'github'] as const) if (p[k].trim() && !URL_RE.test(p[k].trim())) e[k] = `${labels[k]} must start with http:// or https://`
  if (!p.experience.length) e.experience = 'Add at least one experience entry'
  p.experience.forEach((x, i) => {
    if (!x.role.trim()) e[`experience.${i}.role`] = `Experience ${i + 1}: job title is required`
    if (!x.company.trim()) e[`experience.${i}.company`] = `Experience ${i + 1}: company is required`
    if (!x.dates.trim()) e[`experience.${i}.dates`] = `Experience ${i + 1}: dates are required`
    if (!x.details.trim()) e[`experience.${i}.details`] = `Experience ${i + 1}: details are required`
  })
  if (!p.projects.length) e.projects = 'Add at least one project'
  p.projects.forEach((x, i) => {
    if (!x.name.trim()) e[`projects.${i}.name`] = `Project ${i + 1}: name is required`
    if (!x.description.trim()) e[`projects.${i}.description`] = `Project ${i + 1}: description is required`
    if (!x.technologies.trim()) e[`projects.${i}.technologies`] = `Project ${i + 1}: technologies are required`
    if (!x.link.trim()) e[`projects.${i}.link`] = `Project ${i + 1}: link is required`
    else if (!URL_RE.test(x.link.trim())) e[`projects.${i}.link`] = `Project ${i + 1}: link must start with http:// or https://`
  })
  return e
}
const tabFor = (key: string): 'profile' | 'experience' | 'projects' | 'education' =>
  key.startsWith('experience') ? 'experience' : key.startsWith('projects') ? 'projects' : key === 'education' || key === 'certifications' ? 'education' : 'profile'
const storageKey = 'axemax-portfolio-draft-v2'

export default function PortfolioBuilder({ onClose, initialTheme = 'dark', token, onSessionExpired }: { onClose: () => void; initialTheme?: 'dark' | 'light'; token?: string; onSessionExpired?: () => void }) {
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
  const inv = (key: string) => ({ 'aria-invalid': !!errors[key] || undefined, required: true })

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
        body: JSON.stringify({ ...portfolio, template }),
      })
      if (r.status === 401) { onSessionExpired?.(); return }
      if (!r.ok) {
        const e = await readError(r, 'Could not save your portfolio.')
        if (e.fields) { setErrors(e.fields); const k = Object.keys(e.fields)[0]; if (k) setActiveTab(tabFor(k)) }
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
    { key: 'website', label: 'Portfolio / website URL', placeholder: 'https://...' },
    { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/...' },
    { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/...' },
    { key: 'summary', label: 'Professional summary', placeholder: 'Write a short introduction about your strengths and goals...', multiline: true },
    { key: 'skills', label: 'Skills (comma-separated)', placeholder: 'Java, React, SQL, communication...', multiline: true },
  ]
  return <div className={`builder-shell theme-${theme}`}>
    <header className="builder-topbar no-print"><button className="builder-back" onClick={onClose}><ArrowLeft size={16}/> Back to AxeMax</button><div className="builder-brand"><span className="builder-brand-mark">A<span>M</span></span><span><strong>AXEMAX</strong><small>PORTFOLIO BUILDER</small></span></div><div className="builder-top-actions"><span className="save-indicator">● {savedLabel}</span><button className="builder-theme" onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Light preview' : 'Dark preview'}</button><button className="builder-export" onClick={exportPdf}><Download size={15}/> Download PDF</button><button className="builder-export builder-save" onClick={saveToAccount} disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save to account'}</button></div></header>
    <div className="builder-intro no-print"><div><div className="builder-eyebrow"><Sparkles size={13}/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Build a portfolio that<br/><span>opens doors.</span></h1><p>Add your details, preview your story, and export a polished portfolio PDF. All fields are required. Save to your account to keep it and load it on any device.</p></div><div className="builder-step-note"><FileText size={22}/><span><strong>Made for your next opportunity</strong><small>Recruiters · Clients · Collaborators</small></span></div></div>
    <main className="builder-workspace">
      <section className="builder-editor no-print"><div className="editor-heading"><div><span className="builder-eyebrow">STEP 01 — YOUR CONTENT</span><h2>Tell your story</h2></div><span className="completion-pill">{[portfolio.name, portfolio.role, portfolio.summary, portfolio.skills].filter(v => v.trim()).length}/4 essentials</span></div>
        {status && <div className={`builder-status ${status.kind}`} role="status">{status.text}</div>}{Object.keys(errors).length > 0 && <ul className="builder-errors">{Object.values(errors).slice(0, 8).map((m, i) => <li key={i}>{m}</li>)}{Object.keys(errors).length > 8 && <li>…and {Object.keys(errors).length - 8} more</li>}</ul>}
        <div className="builder-tabs" role="tablist"><button className={activeTab==='profile'?'selected':''} onClick={()=>setActiveTab('profile')}>Profile</button><button className={activeTab==='experience'?'selected':''} onClick={()=>setActiveTab('experience')}>Experience</button><button className={activeTab==='projects'?'selected':''} onClick={()=>setActiveTab('projects')}>Projects</button><button className={activeTab==='education'?'selected':''} onClick={()=>setActiveTab('education')}>Education</button></div>
        {activeTab === 'profile' && <div className="builder-fields">{fields.map(field => <label key={field.key} className={field.multiline ? 'field-wide' : ''}>{field.label}{field.multiline ? <textarea {...inv(field.key)} value={String(portfolio[field.key])} placeholder={field.placeholder} rows={field.key==='summary'?4:3} onChange={e=>update(field.key,e.target.value as never)}/> : <input {...inv(field.key)} type={field.key==='email'?'email':field.key==='phone'?'tel':['website','linkedin','github'].includes(field.key)?'url':'text'} value={String(portfolio[field.key])} placeholder={field.placeholder} onChange={e=>update(field.key,e.target.value as never)}/>}{err(field.key) && <small className="field-error">{err(field.key)}</small>}</label>)}</div>}
        {activeTab === 'experience' && <div className="builder-repeater">{portfolio.experience.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Experience {index+1}</strong><button aria-label="Remove experience" disabled={portfolio.experience.length===1} onClick={()=>update('experience',portfolio.experience.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Job title<input {...inv(`experience.${index}.role`)} value={item.role} onChange={e=>updateExperience(index,'role',e.target.value)} placeholder="Software Engineer"/></label><label>Company<input {...inv(`experience.${index}.company`)} value={item.company} onChange={e=>updateExperience(index,'company',e.target.value)} placeholder="Company name"/></label><label>Dates<input {...inv(`experience.${index}.dates`)} value={item.dates} onChange={e=>updateExperience(index,'dates',e.target.value)} placeholder="2022 — Present"/></label><label>Key contributions<textarea {...inv(`experience.${index}.details`)} rows={3} value={item.details} onChange={e=>updateExperience(index,'details',e.target.value)} placeholder="What did you build, improve, or achieve?"/></label></div>)}<button className="add-entry" onClick={()=>update('experience',[...portfolio.experience,{role:'',company:'',dates:'',details:''}])}><Plus size={15}/> Add experience</button></div>}
        {activeTab === 'projects' && <div className="builder-repeater">{portfolio.projects.map((item,index)=><div className="repeater-card" key={index}><div className="repeater-heading"><strong>Project {index+1}</strong><button aria-label="Remove project" disabled={portfolio.projects.length===1} onClick={()=>update('projects',portfolio.projects.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div><label>Project name<input {...inv(`projects.${index}.name`)} value={item.name} onChange={e=>updateProject(index,'name',e.target.value)} placeholder="Project name"/></label><label>Description<textarea {...inv(`projects.${index}.description`)} rows={3} value={item.description} onChange={e=>updateProject(index,'description',e.target.value)} placeholder="What problem does it solve? What was your contribution?"/></label><label>Technologies<input {...inv(`projects.${index}.technologies`)} value={item.technologies} onChange={e=>updateProject(index,'technologies',e.target.value)} placeholder="React, Java, PostgreSQL"/></label><label>Project URL<input {...inv(`projects.${index}.link`)} value={item.link} onChange={e=>updateProject(index,'link',e.target.value)} placeholder="https://..."/></label></div>)}<button className="add-entry" onClick={()=>update('projects',[...portfolio.projects,{name:'',description:'',technologies:'',link:''}])}><Plus size={15}/> Add project</button></div>}
        {activeTab === 'education' && <div className="builder-fields"><label className="field-wide">Education<textarea {...inv('education')} rows={5} value={portfolio.education} onChange={e=>update('education',e.target.value)} placeholder="Degree, institution, graduation year"/></label><label className="field-wide">Certifications and achievements<textarea {...inv('certifications')} rows={5} value={portfolio.certifications} onChange={e=>update('certifications',e.target.value)} placeholder="Certifications, awards, courses, publications"/></label><div className="editor-tip"><Sparkles size={16}/><span><strong>Keep it focused.</strong> Lead with the most relevant qualification and achievements for the role you want.</span></div></div>}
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
