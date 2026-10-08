import React, { useState } from 'react'
import { Activity, ArrowDown, ArrowRight, BarChart3, BookOpen, Brain, CalendarDays, Check, CheckCircle2, ChevronDown, Clock3, Focus, Goal, Menu, Play, ShieldCheck, Sparkles, Target, X } from 'lucide-react'
import './landing.css'

const features = [
  [BarChart3, 'Track grades', 'See where you stand and how each subject is moving toward your targets.'],
  [CalendarDays, 'Plan smarter', 'Bring assignments, deadlines, and study blocks into one clear plan.'],
  [Sparkles, 'Get guidance', 'Turn your subjects, goals, and upcoming work into a useful next step.'],
  [Goal, 'Reach your goals', 'Build steady habits and see the progress you make along the way.']
]

const capabilities = [
  [CalendarDays, 'A planner built around your week', 'Schedule tasks and study blocks by time, then move them as your week changes.'],
  [BarChart3, 'Grades with context', 'Keep subject grades, target grades, and upcoming assessments together.'],
  [BookOpen, 'Know each subject better', 'Track topics and mastery so you can spend more time where it helps.'],
  [Brain, 'Study Coach', 'Get suggestions based on the study information you choose to add.'],
  [Focus, 'Focused study sessions', 'Use a simple timer and keep a record of the sessions you complete.'],
  [Activity, 'Progress you can understand', 'Review study time, completed work, and topic patterns as your data grows.']
]

function Mark() { return <span className="landing-mark"><i /><i /><i /></span> }

function ProductPreview() {
  return <div className="preview-wrap" aria-label="Illustrative StudyBridge dashboard preview">
    <div className="preview-glow" />
    <div className="preview-window">
      <div className="preview-top"><span className="preview-dots"><i /><i /><i /></span><span className="preview-address">app.studybridge</span><span className="preview-live"><i /> Sample workspace</span></div>
      <div className="preview-body">
        <aside className="preview-side"><Mark /><div className="preview-nav active">⌂ <span>Dashboard</span></div><div className="preview-nav">◷ <span>Planner</span></div><div className="preview-nav">▤ <span>Subjects</span></div><div className="preview-nav">◉ <span>Focus</span></div><div className="preview-side-foot" /></aside>
        <div className="preview-main"><div className="preview-greeting"><div><small>YOUR STUDY SPACE</small><h3>Good morning.</h3><p>One clear step at a time.</p></div><span className="preview-avatar">S</span></div>
          <div className="preview-action"><div><small><Sparkles size={11} /> NEXT STEP</small><strong>Review a topic</strong><span>Choose a subject to get started</span></div><span className="preview-circle"><ArrowRight size={17} /></span></div>
          <div className="preview-stats"><div><CalendarDays size={14} /><span>Your plan</span><b>Ready when you are</b></div><div><Target size={14} /><span>Your goals</span><b>Set your first goal</b></div></div>
          <div className="preview-lower"><div><strong>Today's plan</strong><div className="preview-empty"><span /><i /><span /><i /><span /><i /></div><small>Add a task or study block to begin.</small></div><div className="preview-week"><strong>This week</strong><div className="preview-bars">{[24,38,28,52,43,25,34].map((n, i) => <i key={i} style={{ height: `${n}px` }} />)}</div><small>Study time appears here as you log sessions.</small></div></div>
        </div>
      </div>
    </div>
    <div className="preview-note"><span><Check size={14} /></span><div><strong>Your space, your pace</strong><small>This is an illustrative preview</small></div></div>
  </div>
}

export default function LandingPage({ onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <div className="landing-page">
    <header className="landing-header"><a href="#top" className="landing-brand" aria-label="StudyBridge home" onClick={closeMenu}><Mark /><strong>StudyBridge</strong></a>
      <button className="landing-menu-toggle" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      <nav className={menuOpen ? 'landing-nav open' : 'landing-nav'} aria-label="Main navigation"><a href="#features" onClick={closeMenu}>Features</a><a href="#pricing" onClick={closeMenu}>Pricing</a><a href="#about" onClick={closeMenu}>About</a><button className="landing-login" onClick={() => { closeMenu(); onLogin() }}>Log in</button><button className="landing-button small" onClick={() => { closeMenu(); onRegister() }}>Get started free <ArrowRight size={15} /></button></nav>
    </header>
    <main id="top">
      <section className="landing-hero"><div className="hero-copy"><span className="hero-kicker"><span /> A calmer way to stay on track</span><h1>Study smarter.<br />Know <em>what’s next.</em></h1><p className="hero-description">StudyBridge is your personal academic workspace. Track your progress, plan your study time, and get thoughtful guidance for the goals you care about.</p><div className="hero-actions"><button className="landing-button" onClick={onRegister}>Get started free <ArrowRight size={16} /></button><button className="landing-demo-button" onClick={() => setDemoOpen(true)}><span><Play size={13} fill="currentColor" /></span> Watch the demo</button></div><div className="hero-reassurance"><ShieldCheck size={15} /> Start with an empty workspace. Add only what matters to you.</div></div>
        <ProductPreview />
      </section>
      <section className="feature-ribbon" aria-label="StudyBridge benefits">{features.map(([Icon, title, text]) => <article key={title}><span className="ribbon-icon"><Icon size={17} /></span><div><strong>{title}</strong><p>{text}</p></div></article>)}</section>
      <section className="value-section" id="about"><div className="value-heading"><span className="section-kicker">MADE FOR YOUR REAL SCHOOL WEEK</span><h2>Your academic journey,<br /><em>all in one place.</em></h2><p>When your work, goals, and study time live together, it’s easier to decide what deserves your attention next.</p><a className="inline-link" href="#how-it-works">See how it works <ArrowRight size={15} /></a></div><div className="value-list">{['Stay on top of assignments and deadlines', 'Understand grades and subject progress', 'Give difficult topics a little more attention', 'Build a study rhythm that fits your life'].map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><CheckCircle2 size={17} /></div>)}</div></section>
      <section className="capabilities-section" id="features"><div className="section-title"><span className="section-kicker">TOOLS THAT WORK TOGETHER</span><h2>A better plan for the whole picture.</h2><p>Keep the everyday details close, with room to understand the bigger picture.</p></div><div className="capability-grid">{capabilities.map(([Icon, title, text]) => <article key={title}><span><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="steps-section" id="how-it-works"><div className="section-title"><span className="section-kicker">GET STARTED IN THREE STEPS</span><h2>Start where you are.</h2></div><div className="steps-grid"><article><span>01</span><h3>Add your study details</h3><p>Set up subjects, targets, and goals that make sense for you.</p></article><article><span>02</span><h3>Make a plan</h3><p>Organize schoolwork and find time for the next useful study session.</p></article><article><span>03</span><h3>Learn as you go</h3><p>Review your progress and adjust your plan as the term changes.</p></article></div></section>
      <section className="pricing-section" id="pricing"><div className="section-title"><span className="section-kicker">SIMPLE BY DESIGN</span><h2>Start free. Keep your options open.</h2><p>Core planning tools are here to help you build a routine, without a paywall around the basics.</p></div><div className="pricing-grid"><article className="price-card"><div><span className="price-label">FREE</span><h3>Your study essentials</h3><p>Everything you need to create a clear plan and build steady habits.</p></div><ul>{['Planner and task list', 'Subjects and grade tracking', 'Focus timer and session history', 'Goals and progress overview'].map(x => <li key={x}><Check size={15} />{x}</li>)}</ul><button className="landing-button price-cta" onClick={onRegister}>Get started free <ArrowRight size={15} /></button></article><article className="price-card planned"><div><span className="price-label">ON THE ROADMAP</span><h3>StudyBridge Pro</h3><p>Advanced study tools are being explored for a future plan.</p></div><ul>{['More adaptive practice', 'Deeper progress insights', 'Guided exam preparation', 'Additional planning support'].map(x => <li key={x}><Sparkles size={15} />{x}</li>)}</ul><span className="planned-note">Planned · pricing not yet set</span></article></div></section>
      <section className="landing-cta"><span className="cta-decoration"><ArrowDown size={20} /></span><span className="section-kicker">ONE SMALL STEP IS A GOOD START</span><h2>Your goals deserve<br />a better plan.</h2><p>Build study habits that help you feel more prepared, one week at a time.</p><button className="landing-button light" onClick={onRegister}>Get started free <ArrowRight size={16} /></button></section>
    </main>
    <footer className="landing-footer"><div className="footer-brand"><a href="#top" className="landing-brand"><Mark /><strong>StudyBridge</strong></a><p>A little more clarity for the work ahead.</p></div><div className="footer-links"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#about">About</a><button onClick={onLogin}>Log in</button><button onClick={onRegister}>Create account</button></div><small>© {new Date().getFullYear()} StudyBridge</small></footer>
    {demoOpen && <div className="demo-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDemoOpen(false) }}><section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-title"><button className="demo-close" onClick={() => setDemoOpen(false)} aria-label="Close demo"><X size={19} /></button><span className="section-kicker">A QUICK LOOK</span><h2 id="demo-title">A little more clarity, from day one.</h2><p>This sample workspace shows how your plan can come together. Your account starts empty, and your own subjects, sessions, and tasks fill it in as you go.</p><ProductPreview /><div className="demo-actions"><button className="landing-button" onClick={() => { setDemoOpen(false); onRegister() }}>Create your workspace <ArrowRight size={15} /></button><button className="text-action" onClick={() => setDemoOpen(false)}>Close preview</button></div></section></div>}
  </div>
}
