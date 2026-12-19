import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Briefcase, Check, CircleAlert, Columns2, Copy, Download, ExternalLink, Eye, FolderGit2, Globe, GraduationCap, ImagePlus, LayoutTemplate, Loader2, Moon, PencilLine, Plus, Sparkles, Sun, Trash2, Upload, User, Wrench, X } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand } from './Logo'
import Paper from './Paper'
import { publicUrl } from './Shell'
import {
  EMPLOYMENT_TYPES, TEMPLATES, clean, initials, isMissing, newEducation, newExperience, newProject, normalize, overall, progress, resizeImage, validate,
  type Education, type Errors, type Experience, type Portfolio, type Project, type Section,
} from './model'
import { ApiFailure, api, type PortfolioRecord } from './session'

type Step = Section | 'style'
const STEPS: Array<{ id: Step; label: string; icon: JSX.Element }> = [
  { id: 'profile', label: 'Profile', icon: <User size={14}/> },
  { id: 'experience', label: 'Experience', icon: <Briefcase size={14}/> },
  { id: 'projects', label: 'Projects', icon: <FolderGit2 size={14}/> },
  { id: 'education', label: 'Education', icon: <GraduationCap size={14}/> },
  { id: 'skills', label: 'Skills', icon: <Wrench size={14}/> },
  { id: 'style', label: 'Style', icon: <LayoutTemplate size={14}/> },
]
const stepOf = (key: string): Step => { const k = key.split('.')[0]; return k === 'skills' ? 'skills' : (['experience', 'projects', 'education'] as Step[]).includes(k as Step) ? k as Step : 'profile' }
const SKILL_IDEAS = ['Java', 'Spring Boot', 'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'SQL', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'Git', 'REST APIs', 'Microservices', 'Kafka', 'HTML', 'CSS', 'Figma', 'Communication', 'Leadership']
type SaveState = 'saved' | 'saving' | 'unsaved' | 'error'

export default function Builder({ ctx, id, step: stepParam }: { ctx: AppCtx; id: number; step?: string }) {
  const [rec, setRec] = useState<PortfolioRecord | null>(null)
  const [doc, setDoc] = useState<Portfolio | null>(null)
  const [title, setTitle] = useState('')
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [save, setSave] = useState<SaveState>('saved')
  const [banner, setBanner] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [view, setView] = useState<'split' | 'form' | 'preview'>('split')
  const [published, setPublished] = useState<PortfolioRecord | null>(null)
  const [publishing, setPublishing] = useState(false)
  const step: Step = STEPS.some(s => s.id === stepParam) ? stepParam as Step : 'profile'
  const lastSaved = useRef('')
  const saving = useRef(false)

  const fail = (e: unknown) => { if (e instanceof ApiFailure && e.status === 401) ctx.sessionExpired(); else ctx.notify('error', e instanceof Error ? e.message : 'Something went wrong.') }

  useEffect(() => {
    api<PortfolioRecord>(`/api/v1/user/portfolios/${id}`, { token: ctx.token })
      .then(r => { const d = normalize(r.data); setRec(r); setDoc(d); setTitle(r.title); lastSaved.current = JSON.stringify({ t: r.title, d: clean(d) }) })
      .catch(e => { if (e instanceof ApiFailure && e.status === 401) ctx.sessionExpired(); else setLoadError(e.message) })
  }, [id])

  // Auto-save drafts 1.5s after the last change.
  useEffect(() => {
    if (!doc) return
    const snap = JSON.stringify({ t: title, d: clean(doc) })
    if (snap === lastSaved.current) { if (!saving.current) setSave('saved'); return }
    setSave('unsaved')
    const timer = setTimeout(() => persist(snap), 1500)
    return () => clearTimeout(timer)
  }, [doc, title])

  async function persist(snap = JSON.stringify({ t: title, d: clean(doc!) })) {
    if (!doc || saving.current) return
    saving.current = true; setSave('saving')
    try {
      const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${id}`, { method: 'PUT', token: ctx.token, body: { title: title.trim() || 'My Portfolio', data: clean(doc) } })
      lastSaved.current = snap; setRec(r); setSave(JSON.stringify({ t: title, d: clean(doc) }) === snap ? 'saved' : 'unsaved')
    } catch (e) { setSave('error'); fail(e) } finally { saving.current = false }
  }
  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (save === 'unsaved' || save === 'saving') { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn)
  }, [save])

  const pr = useMemo(() => doc ? progress(doc) : null, [doc])
  if (loadError) return <div className="center-msg"><div><CircleAlert size={40} color="var(--bad)"/><h1>Couldn't open this portfolio</h1><p>{loadError}</p><a className="btn btn-primary" href="#/dashboard">Back to dashboard</a></div></div>
  if (!doc || !rec || !pr) return <div className="center-msg"><p><Loader2 className="spin" size={20}/> Opening your portfolio…</p></div>

  // ---------- editing helpers ----------
  const clearErr = (k: string) => setErrors(e => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n })
  const set = <K extends keyof Portfolio>(k: K, v: Portfolio[K]) => { setDoc(d => d && { ...d, [k]: v }); clearErr(k as string) }
  const setItem = <L extends 'experience' | 'projects' | 'education'>(list: L, i: number, patch: Partial<Portfolio[L][number]>) => {
    setDoc(d => d && { ...d, [list]: (d[list] as unknown[]).map((x, j) => j === i ? { ...(x as object), ...patch } : x) })
    Object.keys(patch).forEach(f => clearErr(`${list}.${i}.${f}`))
  }
  const addItem = (list: 'experience' | 'projects' | 'education') => setDoc(d => d && { ...d, [list]: [...d[list], list === 'experience' ? newExperience() : list === 'projects' ? newProject() : newEducation()] })
  const removeItem = (list: 'experience' | 'projects' | 'education', i: number) => setDoc(d => d && { ...d, [list]: (d[list] as unknown[]).filter((_, j) => j !== i) })
  /** Show format problems when leaving a field; empty fields are only flagged on Publish. */
  const blurCheck = (key: string) => {
    const m = validate(doc)[key]
    setErrors(e => { const n = { ...e }; if (m && !isMissing(m)) n[key] = m; else if (!m) delete n[key]; return n })
  }
  const state = (key: string) => ({
    'aria-invalid': (!!errors[key] && !isMissing(errors[key])) || undefined,
    'data-missing': (!!errors[key] && isMissing(errors[key])) || undefined,
    onBlur: () => blurCheck(key),
  })
  const msg = (key: string) => errors[key] && !isMissing(errors[key]) ? <small className="field-error">{errors[key]}</small> : null
  const goStep = (s: Step) => ctx.go(`#/builder/${id}/${s}`)
  const idx = STEPS.findIndex(s => s.id === step)
  const prev = STEPS[idx - 1], next = STEPS[idx + 1]

  async function publish() {
    setBanner(null)
    const found = validate(doc!)
    if (Object.keys(found).length) {
      setErrors(found); goStep(stepOf(Object.keys(found)[0]))
      setBanner({ kind: 'error', text: `Almost there — fill in the ${Object.keys(found).length} highlighted field${Object.keys(found).length > 1 ? 's' : ''} to publish.` })
      return
    }
    setPublishing(true)
    try {
      await persist()
      const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${id}/publish`, { method: 'POST', token: ctx.token })
      setRec(r); setPublished(r)
    } catch (e) {
      if (e instanceof ApiFailure && e.fields) { setErrors(e.fields); goStep(stepOf(Object.keys(e.fields)[0])); setBanner({ kind: 'error', text: e.message }) } else fail(e)
    } finally { setPublishing(false) }
  }
  async function downloadPdf() {
    ctx.print(clean(doc!))
    api(`/api/v1/user/portfolios/${id}/download`, { method: 'POST', token: ctx.token }).catch(() => { /* best-effort count */ })
  }

  const saveChip = { saved: <><Check size={13}/> All changes saved</>, saving: <><Loader2 size={13} className="spin"/> Saving…</>, unsaved: <><span className="dot"/> Unsaved changes</>, error: <><CircleAlert size={13}/> Not saved — retrying on next change</> }[save]
  const total = overall(pr)
  const stepPct = (s: Step) => s === 'style' ? 100 : pr[s]

  return <div className="bld">
    <nav className="bld-steps" aria-label="Builder steps">
      <Brand href="#/dashboard" size={28}/>
      {STEPS.map(s => <button key={s.id} className={`step ${step === s.id ? 'active' : ''} ${stepPct(s.id) === 100 && s.id !== 'style' ? 'done' : ''}`} onClick={() => goStep(s.id)} aria-current={step === s.id ? 'step' : undefined}>
        <span className="st-ico">{stepPct(s.id) === 100 && s.id !== 'style' ? <Check size={13}/> : s.icon}</span>{s.label}{s.id !== 'style' && <small>{stepPct(s.id)}%</small>}
      </button>)}
      <div className="side-bottom">
        <div className="bld-progress">Your portfolio is <b>{total}%</b> complete<div className="bar"><b className={total === 100 ? 'full' : ''} style={{ width: `${total}%` }}/></div></div>
        <a className="side-link" href="#/dashboard"><ArrowLeft size={16}/> Dashboard</a>
      </div>
    </nav>

    <div className="bld-main">
      <header className="bld-top">
        <a className="icon-btn" href="#/dashboard" aria-label="Back to dashboard"><ArrowLeft size={17}/></a>
        <div className="bld-title">
          <input value={title} onChange={e => setTitle(e.target.value.slice(0, 80))} aria-label="Portfolio name" placeholder="Portfolio name"/>
          <span className={`save-chip ${save}`} role="status" aria-live="polite">{saveChip}</span>
        </div>
        <div className="seg" role="group" aria-label="Layout">
          <button className={view === 'form' ? 'on' : ''} onClick={() => setView('form')} title="Form only"><PencilLine size={14}/><span className="lbl">Edit</span></button>
          <button className={view === 'split' ? 'on' : ''} onClick={() => setView('split')} title="Form and preview"><Columns2 size={14}/><span className="lbl">Split</span></button>
          <button className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')} title="Preview only"><Eye size={14}/><span className="lbl">Preview</span></button>
        </div>
        <button className="icon-btn" onClick={ctx.toggleTheme} aria-label="Toggle theme">{ctx.theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}</button>
        <button className="btn btn-ghost btn-sm" onClick={downloadPdf}><Download size={15}/><span className="lbl">Download PDF</span></button>
        {rec.published && rec.slug
          ? <button className="btn btn-soft btn-sm" onClick={() => setPublished(rec)}><Globe size={15} color="var(--ok)"/><span className="lbl">Published</span></button>
          : <button className="btn btn-primary btn-sm" onClick={publish} disabled={publishing}>{publishing ? <Loader2 size={15} className="spin"/> : <Globe size={15}/>}<span className="lbl">Publish</span></button>}
      </header>

      <div className={`bld-body ${view === 'form' ? 'no-preview' : view === 'preview' ? 'only-preview' : ''}`}>
        <section className="form-card">
          {banner && <div className={`status-banner ${banner.kind}`} role="status">{banner.text}</div>}
          {step === 'profile' && <>
            <header><h2>Profile Information</h2><p>Tell us about yourself</p></header>
            <PhotoPicker photo={doc.photo} name={doc.name} onChange={v => set('photo', v)} notify={ctx.notify}/>
            <div className="form-grid">
              <label className="field">Full Name<input {...state('name')} value={doc.name} onChange={e => set('name', e.target.value)} placeholder="Sunil Kumar J" autoComplete="name"/>{msg('name')}</label>
              <label className="field">Professional Title<input {...state('role')} value={doc.role} onChange={e => set('role', e.target.value)} placeholder="Senior Software Engineer"/>{msg('role')}</label>
              <label className="field">Email Address<input type="email" {...state('email')} value={doc.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email"/>{msg('email')}</label>
              <label className="field"><span>Phone <em>(PDF only — hidden on your public page)</em></span><input type="tel" {...state('phone')} value={doc.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" autoComplete="tel"/>{msg('phone')}</label>
              <label className="field">Location<input {...state('location')} value={doc.location} onChange={e => set('location', e.target.value)} placeholder="Chennai, India"/>{msg('location')}</label>
              <label className="field"><span>Personal Website <em>(optional)</em></span><input type="url" {...state('website')} value={doc.website} onChange={e => set('website', e.target.value)} placeholder="https://yourname.dev"/>{msg('website')}</label>
              <label className="field"><span>LinkedIn URL <em>(optional)</em></span><input type="url" {...state('linkedin')} value={doc.linkedin} onChange={e => set('linkedin', e.target.value)} placeholder="https://www.linkedin.com/in/you"/>{msg('linkedin')}</label>
              <label className="field"><span>GitHub URL <em>(optional)</em></span><input type="url" {...state('github')} value={doc.github} onChange={e => set('github', e.target.value)} placeholder="https://github.com/you"/>{msg('github')}</label>
              <label className="field wide"><span>Professional Summary <em>({doc.summary.trim().length}/1000 · at least 50)</em></span><textarea {...state('summary')} rows={5} value={doc.summary} onChange={e => set('summary', e.target.value)} placeholder="Write 2–4 sentences about what you do, your strengths and the role you want."/>{msg('summary')}</label>
            </div>
          </>}

          {step === 'experience' && <>
            <header><h2>Work Experience</h2><p>Add your professional experience, newest first</p></header>
            {doc.experience.map((x, i) => <ExperienceCard key={i} i={i} x={x} count={doc.experience.length} state={state} msg={msg}
              onChange={p => setItem('experience', i, p)} onRemove={() => removeItem('experience', i)}/>)}
            <button className="add-btn" onClick={() => addItem('experience')} disabled={doc.experience.length >= 15}><Plus size={16}/> Add Another Experience</button>
          </>}

          {step === 'projects' && <>
            <header><h2>Projects</h2><p>Showcase your best work</p></header>
            {doc.projects.map((x, i) => <ProjectCard key={i} i={i} x={x} count={doc.projects.length} state={state} msg={msg} notify={ctx.notify}
              onChange={p => setItem('projects', i, p)} onRemove={() => removeItem('projects', i)}/>)}
            <button className="add-btn" onClick={() => addItem('projects')} disabled={doc.projects.length >= 10}><Plus size={16}/> Add Project</button>
          </>}

          {step === 'education' && <>
            <header><h2>Education</h2><p>Add your academic background</p></header>
            {doc.education.map((x, i) => <EducationCard key={i} i={i} x={x} count={doc.education.length} state={state} msg={msg}
              onChange={p => setItem('education', i, p)} onRemove={() => removeItem('education', i)}/>)}
            <button className="add-btn" onClick={() => addItem('education')} disabled={doc.education.length >= 10}><Plus size={16}/> Add Education</button>
            <label className="field" style={{ marginTop: 18 }}><span>Certifications &amp; achievements <em>(optional, one per line)</em></span><textarea rows={4} value={doc.certifications} onChange={e => set('certifications', e.target.value)} placeholder={'Oracle Certified Java Programmer\nAWS Cloud Practitioner'}/></label>
          </>}

          {step === 'skills' && <>
            <header><h2>Skills</h2><p>Add at least 3 — press Enter or comma after each one</p></header>
            <SkillsInput skills={doc.skills} onChange={v => set('skills', v)} invalid={!!errors.skills}/>
            {errors.skills && <small className="field-error" style={{ display: 'block', marginTop: 6 }}>{errors.skills}</small>}
            <p style={{ color: 'var(--muted)', fontSize: 13, margin: '18px 0 0' }}>Suggestions</p>
            <div className="suggest">{SKILL_IDEAS.filter(s => !doc.skills.some(x => x.toLowerCase() === s.toLowerCase())).slice(0, 14).map(s => <button key={s} onClick={() => set('skills', [...doc.skills, s])}><Plus size={11}/> {s}</button>)}</div>
            <label className="field" style={{ marginTop: 22 }}><span>Career highlights <em>(optional, one per line)</em></span><textarea rows={5} value={doc.highlights} onChange={e => set('highlights', e.target.value)} placeholder={'5+ years of professional software development experience\nExperience across banking, insurance and airline domains'}/></label>
          </>}

          {step === 'style' && <>
            <header><h2>Choose a Template</h2><p>Pick a professional design. Your content stays the same.</p></header>
            <div className="tpl-pick">{TEMPLATES.map(t => <button key={t.id} className={`tpl-thumb ${doc.template === t.id ? 'chosen' : ''}`} onClick={() => set('template', t.id)} aria-pressed={doc.template === t.id}>
              <div className="mini" aria-hidden="true"><Paper p={{ ...doc, template: t.id }} sample/></div>
              {doc.template === t.id && <span className="tick"><Check size={14}/></span>}
              <figcaption><span>{t.name}<br/><small>{t.blurb}</small></span></figcaption>
            </button>)}</div>
            <div className="card" style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', background: 'var(--panel-2)' }}>
              <Sparkles size={20} color="var(--accent-2)"/><div style={{ flex: 1, minWidth: 200 }}><b>Ready to share?</b><div style={{ color: 'var(--muted)', fontSize: 13 }}>Download a PDF or publish your portfolio at its own link.</div></div>
              <button className="btn btn-ghost" onClick={downloadPdf}><Download size={16}/> Download PDF</button>
              <button className="btn btn-primary" onClick={rec.published ? () => setPublished(rec) : publish} disabled={publishing}><Globe size={16}/> {rec.published ? 'View link' : 'Publish'}</button>
            </div>
          </>}

          <footer className="form-foot">
            {prev ? <button className="btn btn-ghost" onClick={() => goStep(prev.id)}><ArrowLeft size={16}/> Back</button> : <a className="btn btn-ghost" href="#/dashboard"><ArrowLeft size={16}/> Dashboard</a>}
            {next ? <button className="btn btn-primary" onClick={() => goStep(next.id)}>Next: {next.label} <ArrowRight size={16}/></button>
              : <button className="btn btn-primary" onClick={rec.published ? () => setPublished(rec) : publish} disabled={publishing}><Globe size={16}/> {rec.published ? 'View public link' : 'Publish portfolio'}</button>}
          </footer>
        </section>

        {view !== 'form' && <section className="preview-col" aria-label="Live preview">
          <div className="preview-bar"><span><Eye size={14}/> Live preview</span><span>{TEMPLATES.find(t => t.id === doc.template)?.name}</span></div>
          <div className="preview-scroll"><Paper p={doc} sample/></div>
          <p className="preview-note">Faded text is example content. It's replaced as you type and never appears in your PDF.</p>
        </section>}
      </div>
    </div>

    {published && published.slug && <PublishedDialog rec={published} onClose={() => setPublished(null)} onDownload={downloadPdf} ctx={ctx}
      onUnpublish={async () => { try { const r = await api<PortfolioRecord>(`/api/v1/user/portfolios/${id}/unpublish`, { method: 'POST', token: ctx.token }); setRec(r); setPublished(null); ctx.notify('info', 'Unpublished. Your link no longer works.') } catch (e) { fail(e) } }}/>}
  </div>
}

type FieldState = (key: string) => Record<string, unknown>
type Msg = (key: string) => JSX.Element | null

function PhotoPicker({ photo, name, onChange, notify }: { photo: string; name: string; onChange: (v: string) => void; notify: AppCtx['notify'] }) {
  const input = useRef<HTMLInputElement>(null)
  const pick = async (f?: File) => { if (!f) return; try { onChange(await resizeImage(f, 320, 0.85)) } catch (e) { notify('error', e instanceof Error ? e.message : 'Could not use that image.') } }
  return <div className="photo-row">
    <div className="photo-big">{photo ? <img src={photo} alt="Your profile photo"/> : initials(name, '?')}</div>
    <div className="btns">
      <button className="btn btn-ghost btn-sm" onClick={() => input.current?.click()}><Upload size={14}/> {photo ? 'Change Photo' : 'Upload Photo'}</button>
      {photo && <button className="btn btn-sm" style={{ color: 'var(--bad)', background: 'none' }} onClick={() => onChange('')}><Trash2 size={14}/> Remove</button>}
      <small>JPG or PNG, square works best. We shrink it for you.</small>
      <input ref={input} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }}/>
    </div>
  </div>
}

function ExperienceCard({ i, x, count, state, msg, onChange, onRemove }: { i: number; x: Experience; count: number; state: FieldState; msg: Msg; onChange: (p: Partial<Experience>) => void; onRemove: () => void }) {
  const k = (f: string) => `experience.${i}.${f}`
  const thisMonth = new Date().toISOString().slice(0, 7)
  return <div className="entry">
    <div className="entry-head"><b>{x.company || x.role ? [x.role, x.company].filter(Boolean).join(' · ') : `Experience ${i + 1}`}</b><button className="icon-btn" onClick={onRemove} disabled={count === 1} aria-label={`Remove experience ${i + 1}`}><Trash2 size={15}/></button></div>
    <div className="form-grid">
      <label className="field">Company Name<input {...state(k('company'))} value={x.company} onChange={e => onChange({ company: e.target.value })} placeholder="NTT DATA"/>{msg(k('company'))}</label>
      <label className="field">Job Title<input {...state(k('role'))} value={x.role} onChange={e => onChange({ role: e.target.value })} placeholder="Senior Software Engineer"/>{msg(k('role'))}</label>
      <label className="field">Employment Type<select value={x.type} onChange={e => onChange({ type: e.target.value })}>{EMPLOYMENT_TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
      <label className="field"><span>Location <em>(optional)</em></span><input value={x.location} onChange={e => onChange({ location: e.target.value })} placeholder="Chennai, India"/></label>
      <label className="field">Start Date<input type="month" max={thisMonth} {...state(k('start'))} value={x.start} onChange={e => onChange({ start: e.target.value })}/>{msg(k('start'))}</label>
      <label className="field">End Date{x.current ? <input value="Present" disabled/> : <input type="month" max={thisMonth} min={x.start || undefined} {...state(k('end'))} value={x.end} onChange={e => onChange({ end: e.target.value })}/>}{msg(k('end'))}</label>
      <label className="check wide"><input type="checkbox" checked={x.current} onChange={e => onChange({ current: e.target.checked, end: e.target.checked ? '' : x.end })}/> I currently work here</label>
      <label className="field wide">Job Responsibilities &amp; Key Achievements<textarea rows={4} {...state(k('details'))} value={x.details} onChange={e => onChange({ details: e.target.value })} placeholder={'Developed and maintained scalable web applications…\nCut page load times by 40%…'}/>{msg(k('details'))}</label>
      <label className="field wide"><span>Technologies Used <em>(optional)</em></span><input value={x.tech} onChange={e => onChange({ tech: e.target.value })} placeholder="Java, Spring Boot, React, Kafka"/></label>
    </div>
  </div>
}

function ProjectCard({ i, x, count, state, msg, notify, onChange, onRemove }: { i: number; x: Project; count: number; state: FieldState; msg: Msg; notify: AppCtx['notify']; onChange: (p: Partial<Project>) => void; onRemove: () => void }) {
  const k = (f: string) => `projects.${i}.${f}`
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const pick = async (f?: File) => { if (!f) return; try { onChange({ image: await resizeImage(f, 900, 0.78) }) } catch (e) { notify('error', e instanceof Error ? e.message : 'Could not use that image.') } }
  return <div className="entry">
    <div className="entry-head"><b>{x.name || `Project ${i + 1}`}</b><button className="icon-btn" onClick={onRemove} disabled={count === 1} aria-label={`Remove project ${i + 1}`}><Trash2 size={15}/></button></div>
    <button type="button" className={`drop ${over ? 'over' : ''}`} style={{ marginBottom: 14 }} onClick={() => input.current?.click()}
      onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]) }}>
      {x.image ? <><img src={x.image} alt={`${x.name || 'Project'} screenshot`}/><span className="icon-btn drop-x" role="button" aria-label="Remove image" onClick={e => { e.stopPropagation(); onChange({ image: '' }) }}><X size={14}/></span></>
        : <><ImagePlus size={24}/><b>Drag &amp; drop a screenshot here</b><span>or click to upload (optional)</span></>}
    </button>
    <input ref={input} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }}/>
    <div className="form-grid">
      <label className="field wide">Project Name<input {...state(k('name'))} value={x.name} onChange={e => onChange({ name: e.target.value })} placeholder="Foliocraft"/>{msg(k('name'))}</label>
      <label className="field wide"><span>Description <em>(what it does and your contribution)</em></span><textarea rows={3} {...state(k('description'))} value={x.description} onChange={e => onChange({ description: e.target.value })} placeholder="A modern portfolio builder with React & Spring Boot…"/>{msg(k('description'))}</label>
      <label className="field wide"><span>Technologies <em>(optional)</em></span><input value={x.technologies} onChange={e => onChange({ technologies: e.target.value })} placeholder="React, TypeScript, Java, PostgreSQL"/></label>
      <label className="field"><span>Live Demo URL <em>(optional)</em></span><input type="url" {...state(k('link'))} value={x.link} onChange={e => onChange({ link: e.target.value })} placeholder="https://…"/>{msg(k('link'))}</label>
      <label className="field"><span>GitHub URL <em>(optional)</em></span><input type="url" {...state(k('github'))} value={x.github} onChange={e => onChange({ github: e.target.value })} placeholder="https://github.com/you/project"/>{msg(k('github'))}</label>
    </div>
  </div>
}

function EducationCard({ i, x, count, state, msg, onChange, onRemove }: { i: number; x: Education; count: number; state: FieldState; msg: Msg; onChange: (p: Partial<Education>) => void; onRemove: () => void }) {
  const k = (f: string) => `education.${i}.${f}`
  const year = new Date().getFullYear()
  const years = Array.from({ length: 50 }, (_, n) => String(year + 6 - n))
  return <div className="entry">
    <div className="entry-head"><b>{x.degree || `Qualification ${i + 1}`}</b><button className="icon-btn" onClick={onRemove} disabled={count === 1} aria-label={`Remove qualification ${i + 1}`}><Trash2 size={15}/></button></div>
    <div className="form-grid">
      <label className="field wide">Degree<input {...state(k('degree'))} value={x.degree} onChange={e => onChange({ degree: e.target.value })} placeholder="Master of Computer Applications (MCA)"/>{msg(k('degree'))}</label>
      <label className="field wide">Institution / University<input {...state(k('institution'))} value={x.institution} onChange={e => onChange({ institution: e.target.value })} placeholder="Vellore Institute of Technology"/>{msg(k('institution'))}</label>
      <label className="field">Start Year<select value={x.start} onChange={e => onChange({ start: e.target.value })}><option value="">Select</option>{years.map(y => <option key={y}>{y}</option>)}</select></label>
      <label className="field">End Year<select value={x.end} onChange={e => onChange({ end: e.target.value })}><option value="">Select</option>{years.filter(y => !x.start || y >= x.start).map(y => <option key={y}>{y}</option>)}</select></label>
      <label className="field wide"><span>Percentage / CGPA <em>(optional)</em></span><input value={x.grade} onChange={e => onChange({ grade: e.target.value })} placeholder="8.5 CGPA"/></label>
    </div>
  </div>
}

function SkillsInput({ skills, onChange, invalid }: { skills: string[]; onChange: (v: string[]) => void; invalid: boolean }) {
  const [text, setText] = useState('')
  const add = (raw: string) => {
    const items = raw.split(',').map(s => s.trim()).filter(Boolean).map(s => s.slice(0, 40))
    const next = [...skills]
    for (const s of items) if (!next.some(x => x.toLowerCase() === s.toLowerCase()) && next.length < 30) next.push(s)
    onChange(next); setText('')
  }
  return <div className="chips" style={invalid ? { borderColor: 'var(--warn)' } : undefined} onClick={e => (e.currentTarget.querySelector('input') as HTMLInputElement)?.focus()}>
    {skills.map((s, i) => <span className="chip" key={s + i}>{s}<button aria-label={`Remove ${s}`} onClick={() => onChange(skills.filter((_, j) => j !== i))}><X size={13}/></button></span>)}
    <input value={text} placeholder={skills.length ? 'Add another skill…' : 'e.g. Java, React, SQL'} aria-label="Add a skill"
      onChange={e => { const v = e.target.value; if (v.includes(',')) add(v); else setText(v) }}
      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(text) } else if (e.key === 'Backspace' && !text && skills.length) onChange(skills.slice(0, -1)) }}
      onBlur={() => text.trim() && add(text)}/>
  </div>
}

function PublishedDialog({ rec, onClose, onDownload, onUnpublish, ctx }: { rec: PortfolioRecord; onClose: () => void; onDownload: () => void; onUnpublish: () => void; ctx: AppCtx }) {
  const url = publicUrl(rec.slug!)
  const copy = async () => { try { await navigator.clipboard.writeText(url); ctx.notify('ok', 'Link copied.') } catch { ctx.notify('error', 'Could not copy — select the link and copy it.') } }
  return <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="pub-t">
      <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><X size={16}/></button>
      <span className="modal-icon ok"><Check size={36}/></span>
      <h3 id="pub-t">Portfolio Ready!</h3>
      <p>Your portfolio is live. Share this link on your CV, LinkedIn or email signature.</p>
      <div className="share-link"><input readOnly value={url} onFocus={e => e.currentTarget.select()} aria-label="Public link"/><button className="btn btn-soft" onClick={copy}><Copy size={15}/> Copy</button></div>
      <div className="modal-actions">
        <button className="btn btn-primary" onClick={onDownload}><Download size={16}/> Download PDF</button>
        <a className="btn btn-ghost" href={`#/u/${rec.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={16}/> View Portfolio</a>
      </div>
      <button className="btn btn-sm" style={{ marginTop: 14, background: 'none', color: 'var(--muted)' }} onClick={onUnpublish}>Unpublish</button>
    </section>
  </div>
}

