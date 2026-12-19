// The portfolio document the builder edits, plus the checks and progress shared by every screen.
import { RE, isMissing, rules } from './validation'

export type Experience = { company: string; role: string; type: string; location: string; start: string; end: string; current: boolean; details: string; tech: string }
export type Project = { name: string; description: string; technologies: string; link: string; github: string; image: string }
export type Education = { degree: string; institution: string; start: string; end: string; grade: string }
export type TemplateId = 'modern' | 'minimal' | 'developer' | 'creative' | 'executive' | 'corporate'
export type Portfolio = {
  name: string; role: string; email: string; phone: string; location: string
  website: string; linkedin: string; github: string; summary: string; photo: string
  skills: string[]; experience: Experience[]; projects: Project[]; education: Education[]
  certifications: string; highlights: string; template: TemplateId
}

export const EMPLOYMENT_TYPES = ['Full Time', 'Part Time', 'Contract', 'Internship', 'Freelance']
export const newExperience = (): Experience => ({ company: '', role: '', type: 'Full Time', location: '', start: '', end: '', current: false, details: '', tech: '' })
export const newProject = (): Project => ({ name: '', description: '', technologies: '', link: '', github: '', image: '' })
export const newEducation = (): Education => ({ degree: '', institution: '', start: '', end: '', grade: '' })
export const emptyPortfolio = (): Portfolio => ({
  name: '', role: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', summary: '', photo: '',
  skills: [], experience: [newExperience()], projects: [newProject()], education: [newEducation()], certifications: '', highlights: '', template: 'modern',
})

export const TEMPLATES: Array<{ id: TemplateId; name: string; blurb: string }> = [
  { id: 'modern', name: 'Modern Professional', blurb: 'Balanced and polished' },
  { id: 'minimal', name: 'Minimal Clean', blurb: 'Quiet, editorial layout' },
  { id: 'developer', name: 'Developer Dark', blurb: 'Technical, dark header' },
  { id: 'creative', name: 'Creative Portfolio', blurb: 'Bold sidebar layout' },
  { id: 'executive', name: 'Executive Professional', blurb: 'Classic serif styling' },
  { id: 'corporate', name: 'Corporate Classic', blurb: 'Structured two-column' },
]

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const s = (v: unknown) => (typeof v === 'string' ? v : '')

/** Turn anything saved by an older version of the builder into the current shape. */
export function normalize(raw: unknown): Portfolio {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const base = emptyPortfolio()
  const skills = Array.isArray(r.skills) ? (r.skills as unknown[]).map(s).filter(Boolean)
    : s(r.skills).split(',').map(x => x.trim()).filter(Boolean)
  const experience = Array.isArray(r.experience) ? (r.experience as Record<string, unknown>[]).map(x => {
    const e = { ...newExperience(), company: s(x.company), role: s(x.role), type: s(x.type) || 'Full Time', location: s(x.location),
      start: s(x.start), end: s(x.end), current: x.current === true, details: s(x.details), tech: s(x.tech) }
    // Older drafts stored "Jan 2022 – Present" in one field.
    const m = RE.dates.exec(s(x.dates).trim())
    if (m && !e.start) {
      const ym = (mon: string, y: string) => `${y}-${String(MONTHS.indexOf(mon.toLowerCase()) + 1).padStart(2, '0')}`
      e.start = ym(m[1], m[2])
      if (m[3]) e.end = ym(m[3], m[4]); else e.current = true
    }
    return e
  }) : base.experience
  const projects = Array.isArray(r.projects) ? (r.projects as Record<string, unknown>[]).map(x => ({
    ...newProject(), name: s(x.name), description: s(x.description), technologies: s(x.technologies), link: s(x.link), github: s(x.github), image: s(x.image),
  })) : base.projects
  const education = Array.isArray(r.education) ? (r.education as Record<string, unknown>[]).map(x => ({
    ...newEducation(), degree: s(x.degree), institution: s(x.institution), start: s(x.start), end: s(x.end), grade: s(x.grade),
  })) : s(r.education) ? [{ ...newEducation(), degree: s(r.education) }] : base.education
  const template = TEMPLATES.some(t => t.id === r.template) ? r.template as TemplateId : 'modern'
  return {
    ...base, name: s(r.name), role: s(r.role), email: s(r.email), phone: s(r.phone), location: s(r.location),
    website: s(r.website), linkedin: s(r.linkedin), github: s(r.github), summary: s(r.summary), photo: s(r.photo),
    skills, experience: experience.length ? experience : base.experience, projects: projects.length ? projects : base.projects,
    education: education.length ? education : base.education, certifications: s(r.certifications), highlights: s(r.highlights), template,
  }
}

/** Trim text before saving. */
export function clean(p: Portfolio): Portfolio {
  const t = <T extends Record<string, unknown>>(o: T): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as T
  return { ...t(p), skills: p.skills.map(x => x.trim()).filter(Boolean), experience: p.experience.map(t), projects: p.projects.map(t), education: p.education.map(t) }
}

// ---------- Checks (same keys and rules as the server's publish check) ----------
export type Errors = Record<string, string>
const len = (label: string, min: number, max: number) => (v: string) => !v.trim() ? `${label} is required` : v.trim().length < min || v.trim().length > max ? `${label} must be ${min}–${max} characters` : ''
const optUrl = (v: string) => (!v.trim() || /^https?:\/\/\S{3,}$/.test(v.trim()) ? '' : 'Use a full link starting with https://')
const month = (label: string) => (v: string) => (/^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? '' : `${label} is required`)

export const fieldRules: Record<string, (v: string) => string> = {
  name: len('Full name', 2, 80), role: len('Professional title', 2, 100), email: rules.email,
  location: len('Location', 2, 100), summary: len('Professional summary', 50, 1000),
  website: optUrl, linkedin: optUrl, github: optUrl,
  phone: v => (!v.trim() ? '' : rules.phone(v)),
}
const expRules: Record<string, (v: string) => string> = { company: len('Company name', 2, 100), role: len('Job title', 2, 100), start: month('Start date'), details: len('Responsibilities', 30, 2000) }
const projRules: Record<string, (v: string) => string> = { name: len('Project name', 2, 100), description: len('Description', 30, 1000), link: optUrl, github: optUrl }
const eduRules: Record<string, (v: string) => string> = { degree: len('Degree', 2, 120), institution: len('Institution', 2, 120) }

export function validate(p: Portfolio): Errors {
  const e: Errors = {}
  for (const [k, rule] of Object.entries(fieldRules)) { const m = rule(String(p[k as keyof Portfolio] ?? '')); if (m) e[k] = m }
  if (p.skills.length < 3) e.skills = 'Add at least 3 skills'
  p.experience.forEach((x, i) => {
    for (const [k, rule] of Object.entries(expRules)) { const m = rule(String(x[k as keyof Experience])); if (m) e[`experience.${i}.${k}`] = m }
    if (!x.current) {
      if (!/^\d{4}-\d{2}$/.test(x.end)) e[`experience.${i}.end`] = 'End date is required'
      else if (x.start && x.end < x.start) e[`experience.${i}.end`] = 'End date must be after the start date'
    }
  })
  if (!p.experience.length) e.experience = 'Add at least one experience entry'
  p.projects.forEach((x, i) => { for (const [k, rule] of Object.entries(projRules)) { const m = rule(String(x[k as keyof Project])); if (m) e[`projects.${i}.${k}`] = m } })
  if (!p.projects.length) e.projects = 'Add at least one project'
  p.education.forEach((x, i) => { for (const [k, rule] of Object.entries(eduRules)) { const m = rule(String(x[k as keyof Education])); if (m) e[`education.${i}.${k}`] = m } })
  if (!p.education.length) e.education = 'Add at least one qualification'
  return e
}
export { isMissing }

// ---------- Progress ----------
export type Section = 'profile' | 'experience' | 'projects' | 'education' | 'skills'
export const SECTION_LABELS: Record<Section, string> = { profile: 'Profile Information', experience: 'Experience', projects: 'Projects', education: 'Education', skills: 'Skills' }

export function progress(p: Portfolio): Record<Section, number> {
  const e = validate(p)
  const pct = (keys: string[]) => keys.length ? Math.round(keys.filter(k => !e[k]).length / keys.length * 100) : 0
  const filled = (k: keyof Portfolio) => !!String(p[k]).trim()
  const profileKeys = ['name', 'role', 'email', 'location', 'summary']
  const profile = Math.round((pct(profileKeys) * 5 + (p.photo ? 100 : 0) + (filled('phone') && !e.phone ? 100 : 0)) / 7)
  const list = (name: 'experience' | 'projects' | 'education', items: unknown[], fields: string[]) =>
    pct(items.flatMap((_, i) => fields.map(f => `${name}.${i}.${f}`)))
  return {
    profile,
    experience: list('experience', p.experience, ['company', 'role', 'start', 'end', 'details']),
    projects: list('projects', p.projects, ['name', 'description']),
    education: list('education', p.education, ['degree', 'institution']),
    skills: Math.min(100, Math.round(p.skills.length / 3 * 100)),
  }
}
export const overall = (pr: Record<Section, number>) => Math.round(Object.values(pr).reduce((a, b) => a + b, 0) / 5)

// ---------- Display helpers ----------
export function monthLabel(ym: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym)
  if (!m) return ''
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1]} ${m[1]}`
}
export const dateRange = (x: Experience) => [monthLabel(x.start), x.current ? 'Present' : monthLabel(x.end)].filter(Boolean).join(' – ')
export const initials = (name: string, fallback = 'YN') => (name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2) || fallback).toUpperCase()

/** Shrink an uploaded picture to a small JPEG data URL so portfolios stay light. */
export function resizeImage(file: File, maxSide: number, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) { reject(new Error('Please choose an image file.')); return }
    if (file.size > 15 * 1024 * 1024) { reject(new Error('That image is over 15 MB. Please choose a smaller one.')); return }
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale)
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')) }
    img.src = url
  })
}
