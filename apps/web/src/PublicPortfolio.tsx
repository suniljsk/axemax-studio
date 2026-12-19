import { useEffect, useState } from 'react'
import { Check, Download, ExternalLink, Github, Globe, Linkedin, Loader2, Mail, MapPin, Moon, SearchX, Sun } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand } from './Logo'
import { dateRange, initials, normalize, type Portfolio } from './model'
import { ApiFailure, api } from './session'
import { demoPortfolio } from './demo'

type PublicView = { slug: string; title: string; updatedAt: string; data: unknown }

export default function PublicPortfolio({ ctx, slug, demo = false }: { ctx: AppCtx; slug?: string; demo?: boolean }) {
  const [p, setP] = useState<Portfolio | null>(demo ? demoPortfolio : null)
  const [missing, setMissing] = useState('')

  useEffect(() => {
    if (demo || !slug) return
    api<PublicView>(`/api/v1/public/portfolios/${encodeURIComponent(slug)}`)
      .then(v => setP(normalize(v.data)))
      .catch(e => setMissing(e instanceof ApiFailure && e.status === 404 ? "This portfolio isn't published, or the link is wrong." : e.message))
  }, [slug, demo])
  useEffect(() => { if (p?.name) document.title = `${p.name} — ${p.role || 'Portfolio'}`; return () => { document.title = 'FolioCraft' } }, [p])

  if (missing) return <div className="center-msg"><div><SearchX size={44} color="var(--accent-2)"/><h1>Portfolio not found</h1><p>{missing}</p><a className="btn btn-primary" href="#/">Go to FolioCraft</a></div></div>
  if (!p) return <div className="center-msg"><p><Loader2 className="spin" size={20}/> Loading portfolio…</p></div>

  const has = (v: string) => !!v.trim()
  const exp = p.experience.filter(x => has(x.company) || has(x.role))
  const proj = p.projects.filter(x => has(x.name))
  const edu = p.education.filter(x => has(x.degree) || has(x.institution))
  const sections = [exp.length && ['experience', 'Experience'], proj.length && ['projects', 'Projects'], edu.length && ['education', 'Education'], p.skills.length && ['skills', 'Skills']].filter(Boolean) as string[][]
  const jump = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }

  return <div className="pub">
    {demo && <div className="banner-demo">This is an example portfolio. <a href="#/register">Create your own free →</a></div>}
    <div className="wrap">
      <header className="pub-nav">
        <b style={{ fontFamily: 'var(--display)', fontSize: 18 }}>{p.name}</b>
        <nav><a href="#about" onClick={jump('about')}>About</a>{sections.map(([id, l]) => <a key={id} href={`#${id}`} onClick={jump(id)}>{l}</a>)}<a href="#contact" onClick={jump('contact')}>Contact</a></nav>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="icon-btn" onClick={ctx.toggleTheme} aria-label="Toggle theme">{ctx.theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}</button>
          <button className="btn btn-primary btn-sm" onClick={() => ctx.print({ ...p, phone: '' })}><Download size={15}/> Download Resume</button>
        </div>
      </header>
    </div>

    <section className="pub-hero"><div className="wrap">
      <div className="pub-photo">{p.photo ? <img src={p.photo} alt={p.name}/> : initials(p.name)}</div>
      <h1>{p.name}</h1>
      {has(p.role) && <h2>{p.role}</h2>}
      {has(p.location) && <div className="loc"><MapPin size={15}/> {p.location}</div>}
      <div className="pub-social">
        {has(p.linkedin) && <a href={p.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17}/></a>}
        {has(p.github) && <a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17}/></a>}
        {has(p.website) && <a href={p.website} target="_blank" rel="noreferrer" aria-label="Website"><Globe size={17}/></a>}
        {has(p.email) && <a href={`mailto:${p.email}`} aria-label="Email"><Mail size={17}/></a>}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={() => ctx.print({ ...p, phone: '' })}><Download size={16}/> Download Resume</button>
        {has(p.email) && <a className="btn btn-ghost" href={`mailto:${p.email}`}><Mail size={16}/> Get in touch</a>}
      </div>
    </div></section>

    <div className="wrap">
      {has(p.summary) && <section className="pub-sec" id="about"><h3>About</h3><p className="pub-about">{p.summary}</p></section>}

      {has(p.highlights) && <section className="pub-sec"><h3>Career Highlights</h3><ul className="pub-highlights">{p.highlights.split('\n').map(l => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean).map((l, i) => <li key={i}><Check size={16}/>{l}</li>)}</ul></section>}

      {exp.length > 0 && <section className="pub-sec" id="experience"><h3>Experience</h3><div className="timeline">{exp.map((x, i) => <article className="tl-item" key={i}>
        <div className="when">{dateRange(x) || (x.current ? 'Current' : '')}{x.type && x.type !== 'Full Time' ? <><br/>{x.type}</> : null}</div>
        <div><h4>{x.role}</h4><div className="co">{[x.company, x.location].filter(Boolean).join(' · ')}</div>{has(x.details) && <p>{x.details}</p>}
          {has(x.tech) && <div className="tags" style={{ marginTop: 10 }}>{x.tech.split(',').map(t => t.trim()).filter(Boolean).map(t => <span key={t}>{t}</span>)}</div>}</div>
      </article>)}</div></section>}

      {proj.length > 0 && <section className="pub-sec" id="projects"><h3>Projects</h3><div className="pub-projects">{proj.map((x, i) => <article className="pub-proj" key={i}>
        <div className="shot">{x.image ? <img src={x.image} alt={`${x.name} screenshot`} loading="lazy"/> : <ProjectCover name={x.name} tech={x.technologies}/>}</div>
        <div className="body"><h4>{x.name}</h4>{has(x.description) && <p>{x.description}</p>}
          {has(x.technologies) && <div className="tags">{x.technologies.split(',').map(t => t.trim()).filter(Boolean).map(t => <span key={t}>{t}</span>)}</div>}
          {(has(x.link) || has(x.github)) && <div className="links">{has(x.link) && <a href={x.link} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Live demo</a>}{has(x.github) && <a href={x.github} target="_blank" rel="noreferrer"><Github size={14}/> Source</a>}</div>}
        </div>
      </article>)}</div></section>}

      {edu.length > 0 && <section className="pub-sec" id="education"><h3>Education</h3><div className="pub-edu">{edu.map((x, i) => <article className="card" key={i}>
        <h4>{x.degree}</h4><p>{x.institution}</p><p>{[[x.start, x.end].filter(Boolean).join(' – '), x.grade].filter(Boolean).join(' · ')}</p>
      </article>)}</div>
        {has(p.certifications) && <div className="card" style={{ marginTop: 16 }}><h4 style={{ marginBottom: 6 }}>Certifications &amp; achievements</h4><p style={{ color: 'var(--muted)', whiteSpace: 'pre-line', margin: 0 }}>{p.certifications}</p></div>}
      </section>}

      {p.skills.length > 0 && <section className="pub-sec" id="skills"><h3>Skills</h3><div className="tags">{p.skills.map(s => <span key={s} style={{ fontSize: 14, padding: '7px 14px' }}>{s}</span>)}</div></section>}

      <section className="pub-sec pub-contact" id="contact"><h3>Let's Build Something Great Together</h3><p style={{ maxWidth: 640, margin: '0 auto' }}>I'm always interested in connecting with technology professionals, exploring challenging opportunities and collaborating on innovative solutions. Feel free to reach out.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
          {has(p.email) && <a className="btn btn-primary" href={`mailto:${p.email}`}><Mail size={16}/> {p.email}</a>}
          {has(p.linkedin) && <a className="btn btn-ghost" href={p.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn</a>}
        </div>
      </section>
      <footer className="pub-foot">Made with <a href="#/"><Brand size={18}/></a></footer>
    </div>
  </div>
}

/** Generated cover for projects without a screenshot: a colourful mini app window with the project's name and stack. */
const PALETTES = [['#5b4bff', '#9a5cff'], ['#0b6e6e', '#1b3a8c'], ['#14215e', '#3a6fd8'], ['#a3266b', '#ff7a59'], ['#155e3b', '#2fc77e'], ['#7a2ff0', '#ff4fa3']]
function ProjectCover({ name, tech }: { name: string; tech: string }) {
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const [g1, g2] = PALETTES[h % PALETTES.length]
  const stack = tech.split(',').map(t => t.trim()).filter(Boolean).slice(0, 3)
  return <div className="cover" style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }} aria-hidden="true">
    <div className="cover-win">
      <div className="cover-bar"><i/><i/><i/></div>
      <div className="cover-body">
        <b>{name}</b>
        <div className="cover-lines"><span style={{ width: '80%' }}/><span style={{ width: '60%' }}/><span style={{ width: '70%' }}/></div>
        <div className="cover-chips">{stack.map(t => <em key={t}>{t}</em>)}</div>
      </div>
    </div>
  </div>
}
