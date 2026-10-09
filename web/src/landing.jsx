import React, { useEffect, useRef, useState } from 'react'
import { Activity, ArrowDown, ArrowRight, BarChart3, BookOpen, Brain, CalendarDays, Check, CheckCircle2, Focus, Goal, Menu, Play, Sparkles, Target, X } from 'lucide-react'
import './landing.css'

const features = [
  [BarChart3, 'Track Grades', 'See your progress.'],
  [CalendarDays, 'Plan Smarter', 'Stay organized.'],
  [Sparkles, 'Get Guidance', 'AI study coach.'],
  [Goal, 'Reach Your Goals', 'Build your future.']
]

const featureModes = [
  { id: 'planner', label: 'Planner', detail: 'Give the week a shape that can change with you.', icon: CalendarDays },
  { id: 'progress', label: 'Progress', detail: 'See what is moving forward and where a little more time could help.', icon: BarChart3 },
  { id: 'focus', label: 'Focus', detail: 'Make one small, calm study session easier to begin.', icon: Focus }
]

function Mark() { return <span className="landing-mark"><i /><i /><i /></span> }

function ProductPreview() {
  const [step, setStep] = useState(0)
  const sampleSteps = [
    ['Make a little progress', 'Pick one thing you want to work on'],
    ['Set up your week', 'Add a class, task, or study block'],
    ['Take a focused break', 'Your next session can start anytime']
  ]

  return <div className="preview-wrap" aria-label="Illustrative StudyBridge dashboard preview">
    <div className="preview-glow" />
    <div className="preview-window">
      <div className="preview-top"><span className="preview-dots"><i /><i /><i /></span><span className="preview-address">app.studybridge</span><span className="preview-live"><i /> Sample workspace</span></div>
      <div className="preview-body">
        <aside className="preview-side"><Mark /><div className="preview-nav active">⌂ <span>Dashboard</span></div><div className="preview-nav">◷ <span>Planner</span></div><div className="preview-nav">▤ <span>Subjects</span></div><div className="preview-nav">◉ <span>Focus</span></div><div className="preview-side-foot" /></aside>
        <div className="preview-main"><div className="preview-greeting"><div><small>YOUR STUDY SPACE</small><h3>Good morning.</h3><p>One clear step at a time.</p></div><span className="preview-avatar">S</span></div>
          <div className="preview-action"><div><small><Sparkles size={11} /> A GOOD PLACE TO START</small><strong>{sampleSteps[step][0]}</strong><span>{sampleSteps[step][1]}</span></div><button className="preview-circle" aria-label="Show another idea" onClick={() => setStep(index => (index + 1) % sampleSteps.length)}><ArrowRight size={17} /></button></div>
          <div className="preview-stats"><div><CalendarDays size={14} /><span>Your plan</span><b>Ready when you are</b></div><div><Target size={14} /><span>Your goals</span><b>Set your first goal</b></div></div>
          <div className="preview-lower"><div><strong>Today's plan</strong><div className="preview-empty"><span /><i /><span /><i /><span /><i /></div><small>Add a task or study block to begin.</small></div><div className="preview-week"><strong>This week</strong><div className="preview-bars">{[24,38,28,52,43,25,34].map((n, i) => <i key={i} style={{ height: `${n}px` }} />)}</div><small>Study time appears here as you log sessions.</small></div></div>
        </div>
      </div>
    </div>
    <div className="preview-note"><span><Check size={14} /></span><div><strong>Your space, your pace</strong><small>This is an illustrative preview</small></div></div>
  </div>
}

function PlannerIllustration() {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI']
  const schedule = [
    ['Math review', '', 'Biology notes', '', 'Reading'],
    ['', 'Practice set', '', 'Focus block', ''],
    ['English', '', '', 'Review', 'Plan ahead']
  ]

  return <div className="planner-illustration" aria-hidden="true">
    <div className="planner-grid-head"><span>TIME</span>{days.map(day => <span key={day}>{day}</span>)}</div>
    {['9:00', '11:00', '2:00'].map((time, row) => <div className="planner-grid-row" key={time}>
      <time>{time}</time>
      {days.map((day, column) => <div className="planner-grid-cell" key={day}>
        {schedule[row][column] && <span className={`planner-event planner-event-${(row + column) % 4}`}>{schedule[row][column]}</span>}
      </div>)}
    </div>)}
  </div>
}

function ProgressIllustration() {
  const subjects = [
    ['Mathematics', '82%', 82, 'teal'],
    ['Biology', '68%', 68, 'sage'],
    ['English', '74%', 74, 'amber']
  ]

  return <div className="progress-illustration" aria-hidden="true">
    <div className="progress-illustration-heading"><div><small>SUBJECT SNAPSHOT</small><strong>A steady climb</strong></div><span>THIS TERM <ArrowRight size={13} /></span></div>
    <div className="progress-subjects">{subjects.map(([subject, grade, value, tone]) => <div className="progress-subject" key={subject}>
      <div><span>{subject}</span><strong>{grade}</strong></div>
      <div className="progress-track"><i className={`progress-fill ${tone}`} style={{ '--progress': `${value}%` }} /></div>
    </div>)}</div>
    <div className="progress-note"><span className="progress-note-mark"><Activity size={17} /></span><span><strong>Small steps count.</strong><small>Each completed session adds to the picture.</small></span><span className="progress-note-spark" aria-hidden="true">↗</span></div>
  </div>
}

function FocusIllustration() {
  return <div className="focus-illustration" aria-hidden="true">
    <div className="focus-timer-wrap"><div className="focus-timer"><span>FOCUS SESSION</span><strong>25<span>:00</span></strong><small>One thing at a time</small></div></div>
    <div className="focus-side-note"><span className="focus-icon"><Focus size={18} /></span><small>YOUR NEXT STEP</small><strong>Review one topic</strong><span>Start with the part that feels a little tricky.</span><div className="focus-progress"><i /></div><small>25 minutes · break after</small></div>
  </div>
}

function FeatureShowcase() {
  const [activeFeature, setActiveFeature] = useState('planner')
  const activeMode = featureModes.find(mode => mode.id === activeFeature) || featureModes[0]

  const moveTab = event => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const currentIndex = featureModes.findIndex(mode => mode.id === activeFeature)
    const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1
    const nextIndex = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? featureModes.length - 1
        : (currentIndex + direction + featureModes.length) % featureModes.length
    const nextMode = featureModes[nextIndex]
    setActiveFeature(nextMode.id)
    event.currentTarget.parentElement?.querySelector(`#feature-tab-${nextMode.id}`)?.focus()
  }

  return <section className="capabilities-section landing-reveal" id="features">
    <div className="feature-showcase-copy">
      <span className="section-kicker">TOOLS THAT WORK TOGETHER</span>
      <h2>A clearer view of your school week.</h2>
      <p>Choose a view and see how StudyBridge can bring the little details together, at your own pace.</p>
      <div className="feature-mode-list" role="tablist" aria-label="Explore StudyBridge tools" aria-orientation="vertical">
        {featureModes.map(({ id, label, detail, icon: Icon }) => <button
          id={`feature-tab-${id}`}
          className={`feature-mode${activeFeature === id ? ' active' : ''}`}
          key={id}
          type="button"
          role="tab"
          aria-selected={activeFeature === id}
          aria-controls="feature-showcase-panel"
          tabIndex={activeFeature === id ? 0 : -1}
          onClick={() => setActiveFeature(id)}
          onKeyDown={moveTab}
        >
          <span className="feature-mode-icon"><Icon size={18} /></span>
          <span className="feature-mode-copy"><strong>{label}</strong><small>{detail}</small></span>
          <ArrowRight className="feature-mode-arrow" size={16} />
        </button>)}
      </div>
    </div>
    <div className="feature-showcase-panel" id="feature-showcase-panel" role="tabpanel" tabIndex={0} aria-labelledby={`feature-tab-${activeFeature}`}>
      <div className="feature-showcase-top"><span><i /> STUDYBRIDGE · SAMPLE WORKSPACE</span><span>YOUR SPACE, YOUR PACE</span></div>
      <div className="feature-showcase-visual" key={activeFeature}>
        {activeFeature === 'planner' && <PlannerIllustration />}
        {activeFeature === 'progress' && <ProgressIllustration />}
        {activeFeature === 'focus' && <FocusIllustration />}
      </div>
      <div className="feature-showcase-caption"><span>{activeMode.label}</span><span>Illustrative preview · your account starts empty</span></div>
    </div>
  </section>
}

const storyBeats = [
  { number: '01', eyebrow: 'MAKE SPACE FOR WHAT MATTERS', title: 'A week with a little more shape.', body: 'Bring classes, deadlines, and study blocks into one plan you can adjust as life happens.', tag: 'PLAN YOUR WEEK', icon: CalendarDays },
  { number: '02', eyebrow: 'START WITH ONE THING', title: 'Find your focus, one session at a time.', body: 'Choose a task, set a gentle timer, and give yourself a clear place to begin.', tag: '25 MINUTES · ONE TOPIC', icon: Focus },
  { number: '03', eyebrow: 'NOTICE THE SMALL WINS', title: 'Progress grows from showing up.', body: 'See your study rhythm take shape and use it to decide what would help next.', tag: 'YOUR PACE, YOUR PROGRESS', icon: BarChart3 }
]

function StudyStory() {
  return <section className="study-story" aria-label="How StudyBridge supports your study week">
    <div className="story-pin">
      <div className="story-heading"><span className="story-kicker"><i /> A STUDY WEEK, IN THREE SMALL STEPS</span><h2>Make a little room<br />for <em>what comes next.</em></h2><p>Good study habits aren’t built in a day. They grow from a plan that meets you where you are.</p><div className="story-scroll-cue"><span /><small>SCROLL TO FOLLOW ALONG</small></div><div className="story-progress-indicator" aria-hidden="true"><i /></div></div>
      <div className="story-narrative">{storyBeats.map(({ number, eyebrow, title, body, tag }) => <article className="story-beat" key={number}>
        <span className="story-number">{number} <i /></span><small>{eyebrow}</small><h3>{title}</h3><p>{body}</p><span className="story-tag">{tag}</span>
      </article>)}</div>
      <div className="story-stage" aria-hidden="true">{storyBeats.map(({ number, icon: Icon }) => <div className={`story-art story-art-${number}`} key={number}>
        {number === '01' && <div className="story-planner"><div className="story-art-head"><span><Icon size={15} /> MY WEEK</span><b>OCTOBER <ArrowRight size={12} /></b></div><div className="story-days">{['M', 'T', 'W', 'T', 'F'].map((day, i) => <span key={`${day}-${i}`}>{day}<i>{5 + i}</i></span>)}</div><div className="story-calendar-grid">{['Math review', '', 'Biology notes', '', 'Reading', '', 'Focus block', '', 'Practice set', '', '', 'English', '', 'Review', 'Plan ahead'].map((label, i) => <span className={label ? `has-event event-${i % 4}` : ''} key={i}>{label}</span>)}</div><div className="story-plan-note"><span><Check size={13} /></span><div><b>A plan that bends with you</b><small>Move a block when your week changes.</small></div></div></div>}
        {number === '02' && <div className="story-focus-art"><div className="story-focus-orbit"><span /><div><small>ONE THING AT A TIME</small><strong>25<span>:00</span></strong><i>FOCUS SESSION</i></div></div><div className="story-focus-note"><span><Icon size={16} /></span><div><small>UP NEXT</small><b>Review one topic</b><i>Start with what feels tricky.</i></div><ArrowRight size={15} /></div><div className="story-floating-word">just begin</div></div>}
        {number === '03' && <div className="story-progress-art"><div className="story-progress-head"><span>YOUR SUBJECTS</span><b>THIS TERM</b></div>{[['Mathematics', 82, 'teal'], ['Biology', 68, 'sage'], ['English', 74, 'gold']].map(([subject, value, tone]) => <div className="story-progress-row" key={subject}><div><span>{subject}</span><b>{value}%</b></div><i><span className={tone} style={{ width: `${value}%` }} /></i></div>)}<div className="story-chart"><div><small>STUDY TIME THIS WEEK</small><strong>Showing up adds up.</strong></div><div className="story-chart-bars">{[28, 42, 34, 66, 49, 76, 60].map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}</div><div className="story-chart-days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></div></div>}
      </div>)}</div>
    </div>
  </section>
}

export default function LandingPage({ onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const pageRef = useRef(null)
  const previewRef = useRef(null)
  const demoButtonRef = useRef(null)
  const demoDialogRef = useRef(null)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!demoOpen) return

    const trigger = demoButtonRef.current
    const dialog = demoDialogRef.current
    const getFocusable = () => dialog?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])') || []
    getFocusable()[0]?.focus()

    const keepFocusInDialog = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setDemoOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', keepFocusInDialog)
    return () => {
      document.removeEventListener('keydown', keepFocusInDialog)
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [demoOpen])
  useEffect(() => {
    const page = pageRef.current
    if (!page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    page.classList.add('landing-motion-ready')
    const reveals = page.querySelectorAll('.landing-reveal')
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(element => element.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })
    reveals.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const story = pageRef.current?.querySelector('.study-story')
    if (!story) return
    let media
    let disposed = false
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, triggerModule]) => {
      if (disposed) return
      const { gsap } = gsapModule
      gsap.registerPlugin(triggerModule.ScrollTrigger)
      media = gsap.matchMedia()
      media.add('(min-width: 760px) and (prefers-reduced-motion: no-preference)', () => {
        const beats = gsap.utils.toArray('.story-beat', story)
        const art = gsap.utils.toArray('.story-art', story)
        gsap.set([...beats.slice(1), ...art.slice(1)], { autoAlpha: 0, y: 24, scale: 0.985 })
        const timeline = gsap.timeline({ scrollTrigger: {
          trigger: story,
          pin: story.querySelector('.story-pin'),
          start: 'top top',
          end: () => `+=${Math.max(1050, window.innerHeight * 1.5)}`,
          scrub: 0.35,
          anticipatePin: 1
        } })
        timeline.to({}, { duration: 0.24 })
        for (let index = 1; index < beats.length; index += 1) {
          timeline.to([beats[index - 1], art[index - 1]], { autoAlpha: 0, y: -24, scale: 0.96, duration: 0.18 })
          timeline.to([beats[index], art[index]], { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.03 }, '<0.06')
          timeline.to({}, { duration: 0.24 })
        }
        timeline.fromTo(story.querySelector('.story-progress-indicator i'), { scaleX: 0 }, { scaleX: 1, duration: timeline.duration(), ease: 'none' }, 0)
        return () => timeline.scrollTrigger?.kill()
      })
    })
    return () => { disposed = true; media?.revert() }
  }, [])

  const movePreview = event => {
    if (!previewRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    previewRef.current.style.setProperty('--tilt-x', `${x * 5}px`)
    previewRef.current.style.setProperty('--tilt-y', `${y * 4}px`)
  }

  const resetPreview = () => {
    previewRef.current?.style.setProperty('--tilt-x', '0px')
    previewRef.current?.style.setProperty('--tilt-y', '0px')
  }

  return <div className="landing-page" ref={pageRef}>
    <div className="landing-firstfold" id="top">
    <header className="landing-header"><a href="#top" className="landing-brand" aria-label="StudyBridge home" onClick={closeMenu}><Mark /><strong>StudyBridge</strong></a>
      <button className="landing-menu-toggle" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="landing-navigation">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      <nav id="landing-navigation" className={menuOpen ? 'landing-nav open' : 'landing-nav'} aria-label="Main navigation"><a href="#features" onClick={closeMenu}>Features</a><a href="#pricing" onClick={closeMenu}>Pricing</a><a href="#about" onClick={closeMenu}>About</a><button className="landing-login" onClick={() => { closeMenu(); onLogin() }}>Log in</button><button className="landing-button small" onClick={() => { closeMenu(); onRegister() }}>Get Started Free <ArrowRight size={15} /></button></nav>
    </header>
    <div className="landing-main">
      <section className="landing-hero" onPointerMove={movePreview} onPointerLeave={resetPreview}><div className="hero-scenery" aria-hidden="true"><div className="scene-window"><i /><i /></div><div className="scene-plant"><i /><i /><i /><i /><i /><b /></div><div className="scene-books"><i /><i /><i /></div><div className="scene-desk" /><div className="scene-note">Better grades.<br />Bigger dreams.<svg viewBox="0 0 120 18"><path d="M3 13C34 4 75 4 116 10" /></svg></div></div><div className="hero-copy landing-reveal"><h1>Study Smarter.<br />Know <em>What’s Next.</em></h1><p className="hero-description">StudyBridge is your personal academic operating system. Track your progress, plan your study time, and get AI-powered guidance to reach your goals.</p><div className="hero-actions"><button className="landing-button" onClick={onRegister}>Get Started Free <ArrowRight size={16} /></button><button ref={demoButtonRef} className="landing-demo-button" onClick={() => setDemoOpen(true)} aria-haspopup="dialog" aria-controls="studybridge-demo"><span><Play size={13} fill="currentColor" /></span> Watch Demo</button></div></div>
        <div className="hero-product landing-reveal" ref={previewRef}><ProductPreview /></div>
      </section>
      <section className="feature-ribbon landing-reveal" aria-label="StudyBridge benefits">{features.map(([Icon, title, text]) => <article key={title}><span className="ribbon-icon"><Icon size={17} /></span><div><strong>{title}</strong><p>{text.split('.')[0]}</p></div></article>)}</section>
      <section className="hero-stats landing-reveal" aria-label="A few things StudyBridge brings together"><div><strong>One space</strong><span>For the school week ahead</span></div><div><strong>Your subjects</strong><span>Progress, topics, and targets</span></div><div><strong>Study time</strong><span>Planned around your life</span></div><div><strong>Your pace</strong><span>Small steps still count</span></div></section>
    </div>
    </div>
    <main>
      <StudyStory />
      <section className="value-section landing-reveal" id="about"><div className="value-heading"><span className="section-kicker">MADE FOR YOUR REAL SCHOOL WEEK</span><h2>Your academic journey,<br /><em>all in one place.</em></h2><p>When your work, goals, and study time live together, it’s easier to decide what deserves your attention next.</p><a className="inline-link" href="#how-it-works">See how it works <ArrowRight size={15} /></a></div><div className="value-list">{['Stay on top of assignments and deadlines', 'Understand grades and subject progress', 'Give difficult topics a little more attention', 'Build a study rhythm that fits your life'].map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><CheckCircle2 size={17} /></div>)}</div></section>
      <FeatureShowcase />
      <section className="steps-section landing-reveal" id="how-it-works"><div className="section-title"><span className="section-kicker">GET STARTED IN THREE STEPS</span><h2>Start where you are.</h2></div><div className="steps-grid"><article><span>01</span><h3>Add your study details</h3><p>Set up subjects, targets, and goals that make sense for you.</p></article><article><span>02</span><h3>Make a plan</h3><p>Organize schoolwork and find time for the next useful study session.</p></article><article><span>03</span><h3>Learn as you go</h3><p>Review your progress and adjust your plan as the term changes.</p></article></div></section>
      <section className="pricing-section landing-reveal" id="pricing"><div className="section-title"><span className="section-kicker">SIMPLE BY DESIGN</span><h2>Start free. Keep your options open.</h2><p>Core planning tools are here to help you build a routine, without a paywall around the basics.</p></div><div className="pricing-grid"><article className="price-card"><div><span className="price-label">FREE</span><h3>Your study essentials</h3><p>Everything you need to create a clear plan and build steady habits.</p></div><ul>{['Planner and task list', 'Subjects and grade tracking', 'Focus timer and session history', 'Goals and progress overview'].map(x => <li key={x}><Check size={15} />{x}</li>)}</ul><button className="landing-button price-cta" onClick={onRegister}>Get started free <ArrowRight size={15} /></button></article><article className="price-card planned"><div><span className="price-label">ON THE ROADMAP</span><h3>StudyBridge Pro</h3><p>Advanced study tools are being explored for a future plan.</p></div><ul>{['More adaptive practice', 'Deeper progress insights', 'Guided exam preparation', 'Additional planning support'].map(x => <li key={x}><Sparkles size={15} />{x}</li>)}</ul><span className="planned-note">Planned · pricing not yet set</span></article></div></section>
      <section className="landing-cta landing-reveal"><span className="cta-decoration"><ArrowDown size={20} /></span><span className="section-kicker">ONE SMALL STEP IS A GOOD START</span><h2>Your goals deserve<br />a better plan.</h2><p>Build study habits that help you feel more prepared, one week at a time.</p><button className="landing-button light" onClick={onRegister}>Get started free <ArrowRight size={16} /></button></section>
    </main>
    <footer className="landing-footer"><div className="footer-brand"><a href="#top" className="landing-brand"><Mark /><strong>StudyBridge</strong></a><p>A little more clarity for the work ahead.</p><a className="hero-photo-credit" href="https://unsplash.com/photos/a-desk-with-a-notebook-headphones-and-a-potted-plant-T7yUACjd3hU" target="_blank" rel="noreferrer">Desk photo by Kelly Sikkema / Unsplash</a></div><div className="footer-links"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#about">About</a><button onClick={onLogin}>Log in</button><button onClick={onRegister}>Create account</button></div><small>© {new Date().getFullYear()} StudyBridge</small></footer>
    {demoOpen && <div className="demo-backdrop" onClick={event => { if (event.target === event.currentTarget) setDemoOpen(false) }}><section ref={demoDialogRef} id="studybridge-demo" className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-title" tabIndex={-1}><button className="demo-close" onClick={() => setDemoOpen(false)} aria-label="Close demo"><X size={19} /></button><span className="section-kicker">A QUICK LOOK</span><h2 id="demo-title">A little more clarity, from day one.</h2><p>This sample workspace shows how your plan can come together. Your account starts empty, and your own subjects, sessions, and tasks fill it in as you go.</p><ProductPreview /><div className="demo-actions"><button className="landing-button" onClick={() => { setDemoOpen(false); onRegister() }}>Create your workspace <ArrowRight size={15} /></button><button className="text-action" onClick={() => setDemoOpen(false)}>Close preview</button></div></section></div>}
  </div>
}
