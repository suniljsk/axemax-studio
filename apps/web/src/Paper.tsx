// The A4 portfolio document. Used for the live preview, PDF export and dashboard thumbnails.
// Six templates share this markup; each lays it out differently in paper.css.
import { Github, Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { dateRange, initials, type Portfolio } from './model'
import './paper.css'

const SAMPLE: Portfolio = {
  name: 'Your Name', role: 'Full-stack Developer', email: 'you@example.com', phone: '+91 98765 43210', location: 'Chennai, India',
  website: '', linkedin: 'linkedin.com/in/you', github: 'github.com/you', photo: '',
  summary: 'Full-stack developer with 5 years of experience building secure, scalable web applications with Java, Spring Boot and React. I enjoy turning complex workflows into simple, reliable products.',
  skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
  experience: [{ company: 'Acme Technologies', role: 'Senior Software Engineer', type: 'Full Time', location: 'Chennai', start: '2023-01', end: '', current: true, details: 'Led a team of 4 building a financial workflow platform; cut page load times by 40% and shipped 30+ features.', tech: 'React, Spring Boot' }],
  projects: [{ name: 'Task Tracker', description: 'A Kanban-style task manager with real-time updates and role-based access.', technologies: 'React, Spring Boot, PostgreSQL', link: 'github.com/you/task-tracker', github: '', image: '' }],
  education: [{ degree: 'B.E. Computer Science', institution: 'Anna University', start: '2016', end: '2020', grade: '8.4 CGPA' }],
  certifications: '', highlights: '', template: 'modern',
}

const has = (v: string) => !!v.trim()
const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

/** `sample` fills empty sections with faded example content (preview only; never printed). */
export default function Paper({ p, sample = false, hidePhone = false }: { p: Portfolio; sample?: boolean; hidePhone?: boolean }) {
  const S = sample ? SAMPLE : null
  const pick = (v: string, k: keyof Portfolio) => has(v) ? { v, faded: false } : S ? { v: String(S[k]), faded: true } : { v: '', faded: false }
  const name = pick(p.name, 'name'), role = pick(p.role, 'role'), summary = pick(p.summary, 'summary')
  const contacts = [
    { icon: <Mail size={11}/>, v: p.email }, { icon: <Phone size={11}/>, v: hidePhone ? '' : p.phone }, { icon: <MapPin size={11}/>, v: p.location },
    { icon: <Globe size={11}/>, v: short(p.website) }, { icon: <Linkedin size={11}/>, v: short(p.linkedin) }, { icon: <Github size={11}/>, v: short(p.github) },
  ].filter(c => has(c.v))
  const fadedContacts = !contacts.length && S
  const shownContacts = contacts.length ? contacts : S ? [
    { icon: <Mail size={11}/>, v: S.email }, { icon: <MapPin size={11}/>, v: S.location }, { icon: <Github size={11}/>, v: S.github },
  ] : []
  const exp = p.experience.filter(x => has(x.company) || has(x.role))
  const proj = p.projects.filter(x => has(x.name) || has(x.description))
  const edu = p.education.filter(x => has(x.degree) || has(x.institution))
  const list = <T,>(real: T[], fallback: T[]) => real.length ? { items: real, faded: false } : S ? { items: fallback, faded: true } : { items: [], faded: false }
  const E = list(exp, SAMPLE.experience), P = list(proj, SAMPLE.projects), D = list(edu, SAMPLE.education), K = list(p.skills, SAMPLE.skills)
  const f = (faded: boolean) => faded ? ' faded' : ''

  return <article className={`paper tpl-${p.template}`}>
    <header className="pp-header">
      <div className="pp-photo">{p.photo ? <img src={p.photo} alt=""/> : <span>{initials(p.name)}</span>}</div>
      <div className="pp-id">
        <h1 className={f(name.faded)}>{name.v}</h1>
        <h2 className={f(role.faded)}>{role.v}</h2>
        <ul className={`pp-contact${f(!!fadedContacts)}`}>{shownContacts.map((c, i) => <li key={i}>{c.icon}<span>{c.v}</span></li>)}</ul>
      </div>
    </header>
    <div className="pp-body">
      <main className="pp-main">
        {(summary.v) && <section className={`pp-sec${f(summary.faded)}`}><h3>Profile</h3><p>{summary.v}</p></section>}
        {has(p.highlights) && <section className="pp-sec"><h3>Career Highlights</h3><ul className="pp-list">{p.highlights.split('\n').map(l => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul></section>}
        {E.items.length > 0 && <section className={`pp-sec${f(E.faded)}`}><h3>Experience</h3>{E.items.map((x, i) => <div className="pp-entry" key={i}>
          <div className="pp-entry-head"><strong>{x.role || 'Role'}</strong><span>{dateRange(x)}</span></div>
          <div className="pp-sub">{[x.company, x.type !== 'Full Time' ? x.type : '', x.location].filter(Boolean).join(' · ')}</div>
          {has(x.details) && <p className="pre">{x.details}</p>}
          {has(x.tech) && <div className="pp-tech">{x.tech}</div>}
        </div>)}</section>}
        {P.items.length > 0 && <section className={`pp-sec${f(P.faded)}`}><h3>Projects</h3>{P.items.map((x, i) => <div className="pp-entry pp-project" key={i}>
          {x.image && <img className="pp-shot" src={x.image} alt=""/>}
          <div>
            <div className="pp-entry-head"><strong>{x.name || 'Project'}</strong><span>{short(x.link || x.github)}</span></div>
            {has(x.description) && <p>{x.description}</p>}
            {has(x.technologies) && <div className="pp-tech">{x.technologies}</div>}
          </div>
        </div>)}</section>}
      </main>
      <aside className="pp-aside">
        {K.items.length > 0 && <section className={`pp-sec${f(K.faded)}`}><h3>Skills</h3><div className="pp-skills">{K.items.map((s, i) => <span key={i}>{s}</span>)}</div></section>}
        {D.items.length > 0 && <section className={`pp-sec${f(D.faded)}`}><h3>Education</h3>{D.items.map((x, i) => <div className="pp-entry" key={i}>
          <strong>{x.degree}</strong>
          <div className="pp-sub">{x.institution}</div>
          <div className="pp-meta">{[[x.start, x.end].filter(Boolean).join(' – '), x.grade].filter(Boolean).join(' · ')}</div>
        </div>)}</section>}
        {has(p.certifications) && <section className="pp-sec"><h3>Certifications</h3><p className="pre">{p.certifications}</p></section>}
      </aside>
    </div>
    <footer className="pp-footer"><span>Created with Foliocraft</span><span>{new Date().getFullYear()}</span></footer>
  </article>
}
