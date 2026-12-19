import { ArrowRight, Code2, Download, Eye, FileText, LayoutTemplate, Moon, Play, Share2, ShieldCheck, Sparkles, Sun, Wand2, Zap } from 'lucide-react'
import type { AppCtx } from './App'
import { Brand } from './Logo'
import Paper from './Paper'
import { TEMPLATES, emptyPortfolio, type Portfolio } from './model'
import { demoPortfolio } from './demo'

const photo = `${import.meta.env.BASE_URL}profile.jpg`

export default function Landing({ ctx }: { ctx: AppCtx }) {
  const signedIn = !!ctx.token
  const start = () => ctx.go(signedIn ? '#/dashboard' : '#/register')
  const sampleFor = (id: Portfolio['template']): Portfolio => ({ ...demoPortfolio, template: id })

  return <div className="lp">
    <div className="wrap">
      <header className="lp-nav">
        <Brand href="#/"/>
        <nav className="lp-links" aria-label="Sections"><a href="#features" onClick={e => { e.preventDefault(); document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }) }}>Features</a><a href="#templates" onClick={e => { e.preventDefault(); document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' }) }}>Templates</a><a href="#how" onClick={e => { e.preventDefault(); document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }) }}>How it works</a><a href="#faq" onClick={e => { e.preventDefault(); document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }) }}>FAQ</a></nav>
        <div className="lp-actions">
          <button className="icon-btn" onClick={ctx.toggleTheme} aria-label={`Switch to ${ctx.theme === 'dark' ? 'light' : 'dark'} theme`}>{ctx.theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
          {signedIn ? <button className="btn btn-primary" onClick={() => ctx.go('#/dashboard')}>Dashboard <ArrowRight size={16}/></button> : <>
            <button className="btn btn-ghost" onClick={() => ctx.go('#/login')}>Sign In</button>
            <button className="btn btn-primary" onClick={() => ctx.go('#/register')}>Get Started</button>
          </>}
        </div>
      </header>

      <section className="lp-hero">
        <div>
          <span className="lp-pill"><Sparkles size={14}/> Free portfolio builder for developers</span>
          <h1>Build Your Professional <span>Portfolio</span> with Ease</h1>
          <p>Create stunning portfolios and developer profiles in minutes. Customise the design, download a polished PDF, and share it online with your own link.</p>
          <div className="lp-cta">
            <button className="btn btn-primary btn-lg" onClick={start}>{signedIn ? 'Go to dashboard' : 'Get Started Free'} <ArrowRight size={17}/></button>
            <button className="btn btn-ghost btn-lg" onClick={() => ctx.go('#/demo')}><Play size={16}/> View Demo</button>
          </div>
        </div>
        <div className="lp-art" aria-hidden="true">
          <Sparkles className="lp-spark" size={18} style={{ left: '4%', top: '18%' }}/>
          <Sparkles className="lp-spark" size={14} style={{ right: '8%', top: '6%' }}/>
          <Sparkles className="lp-spark" size={22} style={{ left: '40%', bottom: '4%' }}/>
          <MockCard cls="c1" name="Priya Raman" role="UI/UX Designer" tags={['Figma', 'Research']}/>
          <MockCard cls="c2" name="Sunil Kumar J" role="Senior Software Engineer" tags={['Java', 'Spring', 'React']} img={photo}/>
          <MockCard cls="c3" name="Arjun Mehta" role="Developer Dark" tags={['Go', 'K8s']}/>
          <span className="lp-badge"><Code2 size={34}/></span>
        </div>
      </section>

      <section className="lp-feats" aria-label="Highlights">
        <div className="lp-feat"><span><LayoutTemplate size={22}/></span>Beautiful Templates</div>
        <div className="lp-feat"><span><Eye size={22}/></span>Live Preview</div>
        <div className="lp-feat"><span><Download size={22}/></span>Download PDF</div>
        <div className="lp-feat"><span><Share2 size={22}/></span>Share Online</div>
      </section>
    </div>

    <section className="lp-sec" id="features"><div className="wrap">
      <h2>Everything you need to stand out</h2>
      <p>A guided builder that turns your experience into a portfolio recruiters actually read.</p>
      <div className="grid-3">
        {[
          { i: <Wand2 size={20}/>, t: 'Guided, step by step', d: 'Profile, experience, projects, education and skills — one clear step at a time.' },
          { i: <Eye size={20}/>, t: 'Live preview', d: 'See your portfolio update on an A4 page as you type.' },
          { i: <LayoutTemplate size={20}/>, t: 'Six templates', d: 'Modern, minimal, developer dark and more — each with its own layout, not just colours.' },
          { i: <Zap size={20}/>, t: 'Auto-save', d: 'Your work saves to your account automatically. Pick up on any device.' },
          { i: <Share2 size={20}/>, t: 'Public portfolio link', d: 'Publish a website version of your portfolio and share one link.' },
          { i: <ShieldCheck size={20}/>, t: 'Private until you publish', d: 'Drafts are only visible to you. Your phone number never appears on the public page.' },
        ].map(f => <article className="card lp-fcard" key={f.t}><span>{f.i}</span><h3>{f.t}</h3><p>{f.d}</p></article>)}
      </div>
    </div></section>

    <section className="lp-sec" id="templates"><div className="wrap">
      <h2>Pick a design that fits you</h2>
      <p>Switch templates any time — your content stays the same.</p>
      <div className="tpl-grid">{TEMPLATES.map(t => <figure className="tpl-thumb" key={t.id} style={{ margin: 0 }}>
        <div className="mini"><Paper p={sampleFor(t.id)}/></div>
        <figcaption><span>{t.name}</span><small>{t.blurb}</small></figcaption>
      </figure>)}</div>
    </div></section>

    <section className="lp-sec" id="how"><div className="wrap">
      <h2>Ready in three steps</h2>
      <p>Most people finish their first portfolio in under 15 minutes.</p>
      <div className="steps-3">
        <article className="card"><b>1</b><h3>Add your details</h3><p>Fill in your profile, experience, projects, education and skills.</p></article>
        <article className="card"><b>2</b><h3>Choose a template</h3><p>Preview all six designs and pick the one that suits your role.</p></article>
        <article className="card"><b>3</b><h3>Download or share</h3><p>Export a polished PDF or publish your portfolio at its own link.</p></article>
      </div>
    </div></section>

    <section className="lp-sec" id="faq"><div className="wrap">
      <h2>Questions</h2><p>Short answers to what people ask most.</p>
      <div className="faq">
        <details><summary>Is FolioCraft free?</summary><p>Yes. Create an account and build as many portfolios as you like (up to 20).</p></details>
        <details><summary>How do I get a PDF?</summary><p>Click Download PDF. Your browser's print dialog opens — choose "Save as PDF" as the destination.</p></details>
        <details><summary>Who can see my portfolio?</summary><p>Only you, until you click Publish. Then anyone with your link can see the website version. You can unpublish at any time.</p></details>
        <details><summary>Can I change the template later?</summary><p>Any time, from the Style step. Your content stays exactly the same.</p></details>
      </div>
    </div></section>

    <div className="wrap">
      <section className="lp-final">
        <h2>Your next role starts with a great portfolio</h2>
        <p>Create yours now — it's free.</p>
        <button className="btn btn-lg" onClick={start}><FileText size={17}/> {signedIn ? 'Open dashboard' : 'Create my portfolio'}</button>
      </section>
      <footer className="lp-footer">
        <Brand size={26}/>
        <span>© {new Date().getFullYear()} FolioCraft · Built by Sunil Kumar</span>
        <nav><a href="#/demo">Demo</a><a href="https://github.com/suniljsk/axemax-studio" target="_blank" rel="noreferrer">GitHub</a><button onClick={() => ctx.go('#/admin')}>Studio admin</button></nav>
      </footer>
    </div>
  </div>
}

function MockCard({ cls, name, role, tags, img }: { cls: string; name: string; role: string; tags: string[]; img?: string }) {
  return <div className={`lp-card ${cls}`}>
    <div className="lc-top"><span className="lc-ph" style={img ? { backgroundImage: `url(${img})` } : undefined}/><div><b>{name}</b><small>{role}</small></div></div>
    <i/><i className="s"/><i className="a"/><i/><i className="s"/>
    <div className="lc-tags">{tags.map(t => <span key={t}>{t}</span>)}</div>
  </div>
}

export const blank = emptyPortfolio
