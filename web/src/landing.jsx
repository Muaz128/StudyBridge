import React, { useEffect, useRef, useState } from 'react'
import { LazyMotion, domAnimation, m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Focus,
  Goal,
  Lightbulb,
  LineChart,
  Menu,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  X,
  Zap
} from 'lucide-react'
import './landing.css'
import { Button } from './components/ui/button'
import { SpotlightCard } from './components/ui/spotlight-card'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

/* ── Static Data ────────────────────────────────────────── */

const benefitRibbon = [
  { icon: BarChart3, title: 'Track Grades', desc: 'See your progress' },
  { icon: CalendarDays, title: 'Plan Smarter', desc: 'Stay organized' },
  { icon: Sparkles, title: 'Get Guidance', desc: 'AI study coach' },
  { icon: Goal, title: 'Reach Your Goals', desc: 'Build your future' }
]

const whyChecklist = [
  'Stay organized',
  'Know what needs attention',
  'Understand your grades',
  'Prepare for exams',
  'Build consistent study habits'
]

const featureCards = [
  {
    icon: CalendarDays,
    color: 'teal',
    title: 'Smart Academic Planner',
    description: 'Organize tasks, assignments, and study sessions effortlessly with dynamic day and week schedules.'
  },
  {
    icon: BarChart3,
    color: 'emerald',
    title: 'Grade & Assessment Tracking',
    description: 'Monitor your performance and reach your target grades with weighted averages and category trends.'
  },
  {
    icon: BookOpen,
    color: 'teal',
    title: 'Subject & Topic Mastery',
    description: 'Identify weak areas and build real understanding by tracking subject confidence topic by topic.'
  },
  {
    icon: Sparkles,
    color: 'emerald',
    title: 'AI Study Coach',
    description: 'Get personalized recommendations and study plans calibrated to your strengths and upcoming exams.'
  },
  {
    icon: Clock,
    color: 'teal',
    title: 'Focus Sessions',
    description: 'Minimize distractions and maximize productivity with built-in Pomodoro timers and flow tracking.'
  },
  {
    icon: Target,
    color: 'emerald',
    title: 'Practice & Mistake Tracking',
    description: 'Build skills and learn from past mistakes by reviewing error patterns before your next quiz.'
  },
  {
    icon: Lightbulb,
    color: 'teal',
    title: 'Personalized Recommendations',
    description: 'Know what to study next, based on your goals, calendar deadlines, and recent performance data.'
  },
  {
    icon: LineChart,
    color: 'emerald',
    title: 'Academic Progress Analytics',
    description: 'See your growth and spot new opportunities through clear visual reports and meaningful milestones.'
  }
]

const howItWorksSteps = [
  {
    number: '1',
    title: 'Set up your subjects, grades, and goals.',
    description: 'Tell us what you\'re studying and what you want to achieve this semester.'
  },
  {
    number: '2',
    title: 'Get personalized recommendations.',
    description: 'Let StudyBridge create your plan and suggest next steps that fit your schedule.'
  },
  {
    number: '3',
    title: 'Track your progress and improve.',
    description: 'See your results, celebrate your streaks, and keep reaching new academic goals.'
  }
]

const freeFeatures = [
  'Tasks & assignments',
  'Planner & calendar',
  'Subjects & basic grade tracking',
  'Focus timer & progress'
]

const proFeatures = [
  'Everything in Free',
  'AI Study Coach',
  'Adaptive practice & flashcards',
  'Advanced analytics & insights',
  'University planning'
]

const storyChapters = [
  {
    id: 0,
    tag: '01 · MORNING CLARITY',
    title: 'A week with shape, not stress.',
    lead: 'Wake up knowing exactly what deserves your attention. Classes, deadlines, and study blocks automatically arrange into an achievable plan.',
    stats: { label: 'Time saved planning', value: '45 mins/day' },
    badge: 'Smart Scheduler Active'
  },
  {
    id: 1,
    tag: '02 · DEEP FOCUS',
    title: 'Zero friction. Instant flow state.',
    lead: 'Launch targeted Pomodoro focus sessions with single-task clarity. StudyBridge blocks digital noise and guides you through high-yield review.',
    stats: { label: 'Average session focus', value: '94% uninterrupted' },
    badge: 'Focus Chamber: Forces & Motion'
  },
  {
    id: 2,
    tag: '03 · AI COACH ADAPTATION',
    title: 'Your AI coach spots the gaps you miss.',
    lead: 'When a practice problem reveals hesitation, the AI Study Coach instantly serves tailored reinforcement before exam week arrives.',
    stats: { label: 'Targeted accuracy boost', value: '+18% in 14 days' },
    badge: 'Adaptive Diagnostic Complete'
  },
  {
    id: 3,
    tag: '04 · THE MILESTONE',
    title: 'Consistency turns into your dream GPA.',
    lead: 'Celebrate every streak milestone. Watch your grades climb from 74% to 91% as small daily habits compound into lifelong confidence.',
    stats: { label: 'Semester Target Achieved', value: '91% Current Average' },
    badge: 'Dean\'s List Pace Unlocked'
  }
]

/* ── Brand Logo Icon ────────────────────────────────────── */

function StudyBridgeLogoMark({ className = '' }) {
  return (
    <span className={`landing-mark ${className}`} aria-hidden="true">
      <i /><i /><i />
    </span>
  )
}

/* ── Mountain Background SVG Vectors ───────────────────── */

function MistyMountainVector() {
  return (
    <div className="misty-mountain-bg" aria-hidden="true">
      <svg viewBox="0 0 900 600" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Soft atmospheric gradient wash */}
        <defs>
          <linearGradient id="sky-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#eaf3ee" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#d6e8e0" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f8faf9" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mtn-distant" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9cc2b5" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#d9ebe4" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="mtn-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5d9685" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#bedcd1" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="mtn-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e6d5e" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#9ecbbd" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="pines-tone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e5447" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#3d7a6a" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <rect width="900" height="600" fill="url(#sky-wash)" />

        {/* Distant mountain layer */}
        <path
          d="M0 320L120 250L260 310L420 180L560 290L680 230L810 320L900 290V600H0Z"
          fill="url(#mtn-distant)"
        />

        {/* Mid-range peaks */}
        <path
          d="M0 390L90 320L210 370L340 240L480 340L610 270L740 370L860 310L900 350V600H0Z"
          fill="url(#mtn-mid)"
        />

        {/* Closer ridge with winding contours */}
        <path
          d="M0 450L130 360L280 430L410 310L540 420L670 330L790 410L900 370V600H0Z"
          fill="url(#mtn-near)"
        />

        {/* Stylized pine tree silhouettes on slope */}
        <g fill="url(#pines-tone)">
          {/* Cluster 1 */}
          <polygon points="45,430 40,465 50,465" />
          <polygon points="45,420 38,450 52,450" />
          <polygon points="65,425 61,460 69,460" />
          <polygon points="65,415 58,445 72,445" />
          <polygon points="85,440 81,475 89,475" />

          {/* Cluster 2 */}
          <polygon points="175,410 170,450 180,450" />
          <polygon points="175,400 168,435 182,435" />
          <polygon points="195,415 191,455 199,455" />
          <polygon points="215,425 211,465 219,465" />

          {/* Foreground pines */}
          <polygon points="25,480 18,540 32,540" />
          <polygon points="25,465 15,520 35,520" />
          <polygon points="50,490 44,545 56,545" />
          <polygon points="80,510 75,555 85,555" />
        </g>
      </svg>
    </div>
  )
}

function BottomCtaMountainVector() {
  return (
    <div className="bottom-cta-mountain-bg" aria-hidden="true">
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cta-sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#075365" />
            <stop offset="52%" stopColor="#087f8b" />
            <stop offset="100%" stopColor="#176d79" />
          </linearGradient>
          <linearGradient id="cta-mtn-back" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#70b8b3" />
            <stop offset="100%" stopColor="#2c8a91" />
          </linearGradient>
          <linearGradient id="cta-mtn-mid" x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#368c91" />
            <stop offset="100%" stopColor="#126b77" />
          </linearGradient>
          <linearGradient id="cta-mtn-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#176e79" />
            <stop offset="100%" stopColor="#0a4e5e" />
          </linearGradient>
        </defs>

        {/* A curved horizon lets the scene flow out of the cream page like the reference. */}
        <path d="M0 48C150 24 260 45 394 47C536 49 625 75 774 63C919 51 1033 57 1168 34C1288 13 1372 19 1440 26V300H0Z" fill="url(#cta-sky)" />
        <circle cx="1130" cy="90" r="86" fill="#d9e8bd" opacity="0.12" />

        {/* Soft, rolling foothills carry the colour across the whole banner. */}
        <path data-cta-ridge="back"
          d="M0 160C150 132 250 168 390 190C520 211 635 184 760 158C910 126 1040 153 1160 181C1270 207 1360 183 1440 165V300H0Z"
          fill="url(#cta-mtn-back)" opacity="0.7"
        />

        {/* Layered mountain range rising on the right like the reference. */}
        <path data-cta-ridge="mid"
          d="M610 300L812 228L930 246L1085 164L1172 200L1316 78L1390 148L1440 122V300Z"
          fill="url(#cta-mtn-mid)"
        />

        {/* Foreground hill sweeps back toward the study message. */}
        <path data-cta-ridge="front"
          d="M0 227C156 196 272 226 406 248C554 272 684 224 819 207C936 193 1018 225 1115 242C1248 266 1340 231 1440 211V300H0Z"
          fill="url(#cta-mtn-front)"
        />

        {/* A pale winding trail gives the landscape its own path forward. */}
        <path data-cta-river pathLength="1" strokeDasharray="1" d="M690 310C770 275 806 282 864 253C922 223 956 229 1008 196C1050 169 1081 154 1110 141" stroke="#c1e3d4" strokeWidth="15" strokeLinecap="round" opacity="0.78" />
        <path d="M690 310C770 275 806 282 864 253C922 223 956 229 1008 196C1050 169 1081 154 1110 141" stroke="#f2f2d9" strokeWidth="5" strokeLinecap="round" opacity="0.92" />

        {/* Summit flag and small evergreen silhouettes. */}
        <g data-cta-flag>
          <line x1="1316" y1="78" x2="1316" y2="41" stroke="#f4f7ee" strokeWidth="3" strokeLinecap="round" />
          <path d="M1317 42L1346 50L1317 59Z" fill="#ee6571" />
        </g>
        <g fill="#07505d" opacity="0.8">
          <path d="M1368 257L1357 288H1379Z M1368 244L1352 280H1384Z M1368 232L1357 261H1379Z" />
          <path d="M1406 265L1398 290H1414Z M1406 253L1394 282H1418Z M1406 241L1399 265H1413Z" />
          <path d="M1254 272L1248 292H1260Z M1254 261L1245 283H1263Z M1254 251L1248 270H1260Z" />
        </g>
      </svg>
    </div>
  )
}

/* ── Hero Laptop Dashboard UI Mockup ────────────────────── */

function BottomCtaSection({ onRegister }) {
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let disposed = false
    let context
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, triggerModule]) => {
      if (disposed) return
      const { gsap } = gsapModule
      gsap.registerPlugin(triggerModule.ScrollTrigger)
      context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            end: 'top 36%',
            scrub: 0.55
          }
        })
        timeline
          .fromTo('[data-cta-ridge="back"]', { y: 26, opacity: 0.38 }, { y: 0, opacity: 0.7, ease: 'none' }, 0)
          .fromTo('[data-cta-ridge="mid"]', { y: 38, opacity: 0.52 }, { y: 0, opacity: 1, ease: 'none' }, 0.05)
          .fromTo('[data-cta-ridge="front"]', { y: 32, opacity: 0.45 }, { y: 0, opacity: 1, ease: 'none' }, 0.1)
          .fromTo('[data-cta-river]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0.12)
          .fromTo('[data-cta-copy]', { y: 18, opacity: 0 }, { y: 0, opacity: 1, ease: 'power2.out' }, 0.12)
          .fromTo('[data-cta-flag]', { y: 13, opacity: 0, rotate: -3 }, { y: 0, opacity: 1, rotate: 0, ease: 'power2.out' }, 0.28)
      }, section)
    }).catch(() => {})

    return () => {
      disposed = true
      context?.revert()
    }
  }, [])

  const reduceMotion = useReducedMotion()
  return (
    <section className="sb-bottom-cta-section" ref={sectionRef}>
      <div className="bottom-cta-banner">
        <BottomCtaMountainVector />
        <div className="bottom-cta-content" data-cta-copy>
          <h2 className="cta-headline">Your goals deserve a better plan.</h2>
          <p className="cta-subtext">Start building better study habits with StudyBridge.</p>
          <m.button
            className="cta-white-pill-btn"
            onClick={onRegister}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            Get Started Free <ArrowRight size={16} />
          </m.button>
        </div>
      </div>
    </section>
  )
}

function HeroLaptopMockup() {
  const [activeView, setActiveView] = useState('Dashboard')
  const [completedTasks, setCompletedTasks] = useState({ functions: false, physics: false, english: false })
  const [focusStarted, setFocusStarted] = useState(false)
  const [focusRunning, setFocusRunning] = useState(false)
  const [focusSeconds, setFocusSeconds] = useState(45 * 60)
  const completedCount = Object.values(completedTasks).filter(Boolean).length
  const tasksRemaining = Math.max(0, 3 - completedCount)
  const completion = 73 + Math.round((27 * completedCount) / 3)
  const timerLabel = `${String(Math.floor(focusSeconds / 60)).padStart(2, '0')}:${String(focusSeconds % 60).padStart(2, '0')}`

  useEffect(() => {
    if (!focusRunning) return undefined
    const interval = window.setInterval(() => {
      setFocusSeconds(seconds => {
        return Math.max(0, seconds - 1)
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [focusRunning])

  useEffect(() => {
    if (focusSeconds === 0) setFocusRunning(false)
  }, [focusSeconds])

  const toggleTask = key => setCompletedTasks(current => ({ ...current, [key]: !current[key] }))
  const taskRows = [
    { id: 'functions', title: 'Advanced Functions', detail: 'Transformations review', time: '25 min', tone: 'teal' },
    { id: 'physics', title: 'Physics', detail: 'Practice problem set #3', time: '45 min', tone: 'sage' },
    { id: 'english', title: 'English', detail: 'Essay outline review', time: '20 min', tone: 'green' }
  ]
  const navItems = [
    { label: 'Dashboard', icon: Compass },
    { label: 'Today', icon: Calendar },
    { label: 'Planner', icon: CalendarDays },
    { label: 'AI Coach', icon: Sparkles }
  ]

  const renderTask = task => (
    <div className={`disp-plan-row ${completedTasks[task.id] ? 'is-complete' : ''}`} key={task.id}>
      <button
        type="button"
        className={`disp-check-box ${completedTasks[task.id] ? 'checked' : ''}`}
        aria-label={`${completedTasks[task.id] ? 'Mark' : 'Complete'} ${task.title}`}
        aria-pressed={completedTasks[task.id]}
        onClick={() => toggleTask(task.id)}
      >
        {completedTasks[task.id] && <Check size={8} />}
      </button>
      <div className="disp-plan-info">
        <span>{task.title}</span>
        <small>{task.detail}</small>
      </div>
      <span className={`disp-plan-tag ${task.tone}`}>{task.time}</span>
    </div>
  )

  return (
    <div className="hero-laptop-scene">
      {/* Subtle study desk background details */}
      <div className="desk-ambient" aria-hidden="true">
        <div className="desk-plant">
          <div className="plant-pot" />
          <div className="plant-stem stem-1" />
          <div className="plant-stem stem-2" />
          <div className="plant-leaf leaf-1" />
          <div className="plant-leaf leaf-2" />
          <div className="plant-leaf leaf-3" />
        </div>
        <div className="desk-books">
          <div className="book-spine book-sage" />
          <div className="book-spine book-cream" />
          <div className="book-spine book-teal" />
        </div>
        <div className="desk-pencil" />
      </div>

      {/* Floating Badges */}
      <div className="floating-badge badge-coach">
        <span className="badge-icon-wrap teal">
          <Sparkles size={14} />
        </span>
        <div className="badge-content">
          <strong>AI Study Coach</strong>
          <small>Personalized guidance</small>
        </div>
      </div>

      <div className="floating-badge badge-tracker">
        <span className="badge-icon-wrap emerald">
          <BarChart3 size={14} />
        </span>
        <div className="badge-content">
          <strong>Track Progress</strong>
          <small>See real results</small>
        </div>
      </div>

      {/* Handwritten cursive note and arrow */}
      <div className="handwritten-note-wrap" aria-hidden="true">
        <span className="handwritten-text">Better Grades<br />Bigger Dreams</span>
        <svg className="handwritten-arrow" viewBox="0 0 70 50" fill="none">
          <path d="M12 12C28 6 52 14 55 36" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="1 1" />
          <path d="M46 34L55 37L57 27" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Laptop 3D Frame */}
      <div className="laptop-wrapper">
        <div className="laptop-screen">
          <div className="laptop-camera-notch" />
          <div className="laptop-display-content">
            {/* Display Top Bar */}
            <div className="disp-topbar">
              <div className="disp-brand">
                <span className="disp-mini-mark"><i /><i /><i /></span>
                <span>StudyBridge</span>
              </div>
              <div className="disp-search">
                <Compass size={11} />
                <span>Search topics, notes, or tasks...</span>
              </div>
              <div className="disp-user">
                <span className="disp-avatar" aria-hidden="true"><UserRound size={12} /></span>
              </div>
            </div>

            {/* Display Body with Sidebar & Dashboard */}
            <div className="disp-body">
              {/* Mini Sidebar */}
              <nav className="disp-sidebar" aria-label="Sample dashboard views">
                {navItems.map(({ label, icon: Icon }) => (
                  <button
                    className={`disp-nav-item ${activeView === label ? 'active' : ''}`}
                    type="button"
                    key={label}
                    aria-current={activeView === label ? 'page' : undefined}
                    onClick={() => setActiveView(label)}
                  >
                    <Icon size={12} /><span>{label}</span>
                  </button>
                ))}
              </nav>

              {/* Main App Content */}
              <div className="disp-main" aria-live="polite">
                {activeView === 'Dashboard' && <>
                  <div className="disp-greeting">
                    <h2>Good morning.</h2>
                    <p>Here's what needs attention to stay on track today.</p>
                  </div>

                  <div className={`disp-nba-card ${focusStarted ? 'focus-active' : ''}`}>
                    <div className="disp-nba-header">
                      <span className="disp-nba-tag">{focusStarted ? focusSeconds === 0 ? 'Session complete' : 'Focus session' : 'Next Best Action'}</span>
                      <Sparkles size={12} className="disp-sparkle" />
                    </div>
                    <div className="disp-nba-body">
                      <div className="disp-nba-title">Physics - Forces</div>
                      <div className="disp-nba-meta">
                        <span className="disp-badge-time"><Clock size={10} /> 45 min</span>
                        <span className="disp-badge-pri">High priority</span>
                      </div>
                    </div>
                    {!focusStarted ? (
                      <button className="disp-focus-btn" type="button" onClick={() => { setFocusStarted(true); setFocusRunning(true) }}>
                        Start Focus Session <ArrowRight size={11} />
                      </button>
                    ) : (
                      <div className="disp-focus-controls">
                        <strong className="disp-focus-timer" aria-label={`${timerLabel} remaining`}>{timerLabel}</strong>
                        <button type="button" onClick={() => setFocusRunning(running => !running)}>{focusRunning ? 'Pause' : 'Resume'}</button>
                        <button type="button" onClick={() => { setFocusRunning(false); setFocusStarted(false); setFocusSeconds(45 * 60) }}>Reset</button>
                      </div>
                    )}
                  </div>

                  <div className="disp-stats-row">
                    <div className="disp-stat-card"><span className="disp-stat-num">{tasksRemaining}</span><span className="disp-stat-label">Tasks remaining</span></div>
                    <div className="disp-stat-card"><span className="disp-stat-num">2h 15m</span><span className="disp-stat-label">Study time</span></div>
                    <div className="disp-stat-card"><span className="disp-stat-num">{completion}%</span><span className="disp-stat-label">Completion</span></div>
                    <div className="disp-stat-card"><span className="disp-stat-num">4 days</span><span className="disp-stat-label">Consistency</span></div>
                  </div>

                  <div className="disp-plan-preview">
                    <div className="disp-plan-header"><strong>Today's Plan</strong><span>{tasksRemaining} tasks left</span></div>
                    <div className="disp-plan-items">{taskRows.map(renderTask)}</div>
                  </div>
                </>}

                {activeView === 'Today' && <div className="disp-alt-view">
                  <div className="disp-alt-heading"><span className="disp-view-kicker">TODAY · WEDNESDAY</span><h2>Your plan today</h2><p>{tasksRemaining} tasks left · one step at a time</p></div>
                  <div className="disp-plan-items">{taskRows.map(renderTask)}</div>
                  <div className="disp-day-summary"><CheckCircle2 size={12} /> Your next block is ready when you are.</div>
                </div>}

                {activeView === 'Planner' && <div className="disp-alt-view">
                  <div className="disp-alt-heading"><span className="disp-view-kicker">WEEK 8 · OCT 14–18</span><h2>A balanced week</h2><p>Study blocks fit around your classes.</p></div>
                  <div className="disp-week-preview">
                    {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((day, index) => <div className={`disp-week-day ${index === 2 ? 'today' : ''}`} key={day}><strong>{day}</strong><span className="disp-week-block" /><span className="disp-week-block second" /></div>)}
                  </div>
                  <div className="disp-day-summary"><CalendarDays size={12} /> Physics · 3:30 PM · 45 min</div>
                </div>}

                {activeView === 'AI Coach' && <div className="disp-alt-view disp-coach-view">
                  <div className="disp-alt-heading"><span className="disp-view-kicker"><Sparkles size={10} /> STUDYBRIDGE AI COACH</span><h2>One useful next step.</h2></div>
                  <div className="disp-coach-note"><strong>Try a quick retrieval round</strong><p>Review 3 force diagrams before your next Physics session. Short practice now can make tomorrow feel easier.</p></div>
                  <button type="button" className="disp-coach-action" onClick={() => setActiveView('Today')}>See today's plan <ArrowRight size={11} /></button>
                </div>}
              </div>
            </div>
          </div>
        </div>
        {/* Laptop Keyboard Base & Hinge */}
        <div className="laptop-hinge" />
        <div className="laptop-base">
          <div className="laptop-notch" />
        </div>
      </div>
    </div>
  )
}

/* ── Interactive Scrolling Story Section ────────────────── */

function InteractiveStorySection() {
  const [activeChapter, setActiveChapter] = useState(0)
  const [storyFocusSeconds, setStoryFocusSeconds] = useState(24 * 60 + 18)
  const storyContainerRef = useRef(null)
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyContainerRef,
    offset: ['start start', 'end end']
  })

  /* A 300vh track drives the sticky story without pinning or hijacking scroll. */
  useEffect(() => {
    const updateChapter = progress => {
      if (window.innerWidth < 768) return
      const chapterIndex = Math.min(Math.floor(Math.min(progress, 0.9999) * storyChapters.length), storyChapters.length - 1)
      setActiveChapter(current => current === chapterIndex ? current : chapterIndex)
    }
    updateChapter(storyProgress.get())
    return storyProgress.on('change', updateChapter)
  }, [storyProgress])

  useEffect(() => {
    if (activeChapter !== 1 || storyFocusSeconds <= 0) return undefined
    const interval = window.setInterval(() => setStoryFocusSeconds(seconds => Math.max(0, seconds - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [activeChapter, storyFocusSeconds <= 0])

  const selectChapter = index => {
    setActiveChapter(index)
    const container = storyContainerRef.current
    if (!container || window.innerWidth < 768) return
    const travel = Math.max(0, container.offsetHeight - window.innerHeight)
    const progress = (index + 0.5) / storyChapters.length
    const target = window.scrollY + container.getBoundingClientRect().top + travel * progress
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    window.scrollTo({ top: target, behavior })
  }

  const current = storyChapters[activeChapter]

  return (
    <section className="scroll-story-section" id="story" ref={storyContainerRef}>
      <div className="story-wrapper">
        {/* Top Story Header & Chapter Selector */}
        <div className="story-top-row">
          <div className="story-intro">
            <span className="section-pill">SCROLLING EXPERIENCE</span>
            <h2 className="story-main-title">
              A Study Week In Motion.
            </h2>
            <p className="story-main-sub">
              Watch how StudyBridge transforms a chaotic academic workload into a peaceful, repeatable rhythm.
            </p>
          </div>

          {/* Interactive Chapter Pills */}
          <div className="story-chapter-tabs" role="group" aria-label="Story chapters">
            {storyChapters.map((chapter, i) => (
              <button
                key={chapter.id}
                type="button"
                aria-pressed={activeChapter === i}
                className={`chapter-tab-btn ${activeChapter === i ? 'active' : ''}`}
                onClick={() => selectChapter(i)}
              >
                <span className="tab-dot" />
                <span className="tab-label">{chapter.tag.split(' · ')[1]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="story-scrub-bar" aria-hidden="true">
          <m.div
            className="story-scrub-fill"
            style={{ scaleX: storyProgress, transformOrigin: 'left' }}
          />
        </div>

        {/* 2-Column Split: Narrative on Left, Animated Interactive Stage on Right */}
        <div className="story-interactive-grid" aria-live="polite">
          {/* Left Narrative Card */}
          <div className="story-narrative-card">
            <div className="story-beat-kicker">
              <span className="beat-number">0{activeChapter + 1}</span>
              <span className="beat-tag">{current.tag}</span>
            </div>

            <h3 className="story-beat-title">{current.title}</h3>
            <p className="story-beat-lead">{current.lead}</p>

            <div className="story-beat-stat-box">
              <div className="stat-metric-wrap">
                <span className="stat-metric-val">{current.stats.value}</span>
                <span className="stat-metric-lbl">{current.stats.label}</span>
              </div>
              <span className="stat-badge-pill">{current.badge}</span>
            </div>

            <div className="story-controls-hint">
              <span className="hint-scroll-wheel" aria-hidden="true">
                <i />
              </span>
              <span className="story-hint-desktop">Scroll page or click tabs to explore the story</span>
              <span className="story-hint-mobile">Choose a chapter to explore the story</span>
            </div>
          </div>

          {/* Right Stage: Dynamic Animated Component based on chapter */}
          <div className="story-stage-viewport">
            {/* Act 0: The Morning Plan */}
            {activeChapter === 0 && (
              <div className="stage-scene scene-planner animate-fade-in">
                <div className="stage-panel-head">
                  <div className="panel-dots"><span /><span /><span /></div>
                  <span className="panel-title">Smart Calendar · Week 8</span>
                  <span className="panel-status-pill">Auto-Organized</span>
                </div>
                <div className="planner-time-grid">
                  <div className="planner-col-time">
                    <span>09:00</span>
                    <span>11:30</span>
                    <span>14:00</span>
                    <span>16:30</span>
                  </div>
                  <div className="planner-col-day active-day">
                    <span className="day-name">TODAY (WED)</span>
                    <div className="cal-block block-cal-1">
                      <div className="cal-block-top">
                        <strong>Calculus III</strong>
                        <span className="time-sub">09:00 - 10:15</span>
                      </div>
                      <small>Lecture · Limits & Continuity</small>
                    </div>
                    <div className="cal-block block-cal-2">
                      <div className="cal-block-top">
                        <strong>Physics Study Block</strong>
                        <span className="priority-pill">High Priority</span>
                      </div>
                      <small>Forces & Free Body Diagrams · 45m</small>
                    </div>
                    <div className="cal-block block-cal-3">
                      <div className="cal-block-top">
                        <strong>English Literature</strong>
                        <span className="time-sub">14:00 - 15:00</span>
                      </div>
                      <small>Essay Outline Draft</small>
                    </div>
                  </div>
                  <div className="planner-col-day">
                    <span className="day-name">THU</span>
                    <div className="cal-block block-muted">
                      <strong>Chemistry Lab</strong>
                      <span className="time-sub">10:00 - 12:00</span>
                    </div>
                    <div className="cal-block block-cal-4">
                      <strong>AI Coach Review</strong>
                      <span className="time-sub">15:00 - 15:45</span>
                    </div>
                  </div>
                </div>
                <div className="stage-foot-note">
                  <CheckCircle2 size={13} className="text-emerald" />
                  <span>3 conflicts resolved automatically to protect your evening rest.</span>
                </div>
              </div>
            )}

            {/* Act 1: The Deep Focus Chamber */}
            {activeChapter === 1 && (
              <div className="stage-scene scene-focus animate-fade-in">
                <div className="focus-chamber-wrapper">
                  <div className="focus-radial-ring">
                    <div className="focus-timer-clock">
                      <span className="timer-mode-tag"><i /> FOCUS SESSION LIVE</span>
                      <strong className="timer-digits">{String(Math.floor(storyFocusSeconds / 60)).padStart(2, '0')}:{String(storyFocusSeconds % 60).padStart(2, '0')}</strong>
                      <span className="timer-subject-pill">Physics · Forces & Motion</span>
                    </div>
                  </div>
                  <div className="focus-cards-stack">
                    <div className="focus-pill-card active">
                      <span className="focus-pulse-dot" />
                      <div>
                        <strong>Physics Study Block</strong>
                        <small>45 min · Free-body diagrams</small>
                      </div>
                    </div>
                    <div className="focus-pill-card">
                      <Brain size={16} className="text-teal" />
                      <div>
                        <strong>Background tasks muted</strong>
                        <small>One clear goal, no context switching</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Act 2: AI Coach Adaptation */}
            {activeChapter === 2 && (
              <div className="stage-scene scene-ai animate-fade-in">
                <div className="adaptation-heading">
                  <span className="ai-avatar-icon"><Sparkles size={12} /></span>
                  <div><strong>StudyBridge AI Coach</strong><small>Schedule updated around a new deadline</small></div>
                </div>
                <div className="conflict-alert">
                  <Calendar size={14} />
                  <span><strong>New event added</strong><small>Physics test moved to Thursday</small></span>
                  <span className="conflict-new-tag">NEW</span>
                </div>
                <div className="adaptation-comparison">
                  <div className="adaptation-column before">
                    <span className="adaptation-label">BEFORE</span>
                    <div className="adaptation-block muted"><strong>Physics review</strong><small>Thu · 4:00 PM</small></div>
                    <div className="adaptation-block muted"><strong>English reading</strong><small>Thu · 5:00 PM</small></div>
                  </div>
                  <ArrowRight className="adaptation-arrow" size={18} />
                  <div className="adaptation-column after">
                    <span className="adaptation-label">UPDATED PLAN</span>
                    <div className="adaptation-block moved"><strong>Physics review</strong><small>Wed · 3:30 PM</small></div>
                    <div className="adaptation-block"><strong>English reading</strong><small>Thu · 4:00 PM</small></div>
                  </div>
                </div>
                <div className="conflict-resolved-toast"><CheckCircle2 size={15} /><span><strong>Conflict resolved</strong><small>Two blocks reshuffled · evening kept free</small></span></div>
              </div>
            )}

            {/* Act 3: Milestone & Mastery */}
            {activeChapter === 3 && (
              <div className="stage-scene scene-milestone animate-fade-in">
                <div className="milestone-dashboard-stage">
                  <div className="milestone-congrats-card">
                    <div className="trophy-wrap">
                      <Award size={28} className="trophy-icon" />
                    </div>
                    <div className="milestone-meta">
                      <span className="milestone-kicker">A WEEK OF PROGRESS</span>
                      <h3>Small steps add up.</h3>
                      <p>Study blocks complete, a new streak earned, and mastery moving toward your target.</p>
                    </div>
                  </div>

                  <div className="milestone-metrics-grid">
                    <div className="metric-box">
                      <small>Mastery target</small>
                      <strong>82% <ArrowRight size={14} /> 90%</strong>
                      <span className="trend-pos"><TrendingUp size={12} /> Moving steadily</span>
                    </div>
                    <div className="metric-box">
                      <small>Study Streak</small>
                      <strong className="flame-text"><Flame size={20} /> 7 Days</strong>
                      <span className="streak-sub">A week of showing up</span>
                    </div>
                  </div>

                  <div className="milestone-bars-chart">
                    <div className="chart-bar-wrap">
                      <div className="chart-bar-fill" style={{ height: '65%' }} />
                      <span>WK 1</span>
                    </div>
                    <div className="chart-bar-wrap">
                      <div className="chart-bar-fill" style={{ height: '72%' }} />
                      <span>WK 2</span>
                    </div>
                    <div className="chart-bar-wrap">
                      <div className="chart-bar-fill" style={{ height: '78%' }} />
                      <span>WK 3</span>
                    </div>
                    <div className="chart-bar-wrap">
                      <div className="chart-bar-fill" style={{ height: '86%' }} />
                      <span>WK 4</span>
                    </div>
                    <div className="chart-bar-wrap active">
                      <div className="chart-bar-fill highlight" style={{ height: '94%' }} />
                      <strong>WK 5</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Interactive Demo Modal Component ───────────────────── */

function DemoInteractiveModal({ isOpen, onClose, onRegister }) {
  const [activeStep, setActiveStep] = useState(0)
  const reduceMotion = useReducedMotion()
  useEffect(() => { if (isOpen) setActiveStep(0) }, [isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose() }}>
      {isOpen && <DialogContent className="demo-modal-dialog" overlayClassName="demo-modal-backdrop">
        <DialogClose asChild>
          <button type="button" className="demo-modal-close" aria-label="Close interactive demo">
          <X size={20} />
          </button>
        </DialogClose>

        <span className="section-pill">A QUICK PRODUCT TOUR</span>
        <DialogTitle asChild><h2 id="demo-title" className="demo-modal-h2">A calmer way to plan your week.</h2></DialogTitle>
        <DialogDescription asChild><p className="demo-modal-desc">Explore how StudyBridge turns your next step into a clear plan.</p></DialogDescription>

        <div className="walkthrough-layout">
          <div className="walkthrough-step-list" aria-label="Walkthrough steps">
            {[
              { title: 'AI Priority Engine', label: '01' },
              { title: 'Smart Time-Blocking', label: '02' },
              { title: 'Grade & Mastery Analytics', label: '03' }
            ].map((item, index) => (
              <button
                type="button"
                key={item.label}
                className={`walkthrough-step ${activeStep === index ? 'active' : ''}`}
                aria-current={activeStep === index ? 'step' : undefined}
                onClick={() => setActiveStep(index)}
              >
                <span>{item.label}</span><strong>{item.title}</strong>
              </button>
            ))}
          </div>

          <m.div
            key={activeStep}
            className={`walkthrough-preview walkthrough-preview-${activeStep + 1}`}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28 }}
            aria-live="polite"
          >
            {activeStep === 0 && <>
              <div className="walkthrough-preview-head"><span><Sparkles size={14} /> NEXT BEST ACTION</span><small>Made for your goals</small></div>
              <div className="walk-priority-card"><div className="walk-priority-icon"><BookOpen size={18} /></div><div><small>PHYSICS · FORCES</small><strong>Review free-body diagrams</strong><span>45 min · High priority</span></div><span className="walk-priority-score">82%</span></div>
              <div className="walk-insight-line"><CheckCircle2 size={14} /> One focused review can strengthen your next quiz.</div>
            </>}
            {activeStep === 1 && <>
              <div className="walkthrough-preview-head"><span><CalendarDays size={14} /> YOUR WEEK, IN BALANCE</span><small>Class time protected</small></div>
              <div className="walk-week-grid">
                {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((day, index) => <div className={`walk-week-day ${index === 2 ? 'selected' : ''}`} key={day}><strong>{day}</strong><i className="lecture" /><i className={index === 2 ? 'focus' : 'study'} /><i className="rest" /></div>)}
              </div>
              <div className="walk-insight-line"><Clock size={14} /> Study blocks make room for class, breaks, and rest.</div>
            </>}
            {activeStep === 2 && <>
              <div className="walkthrough-preview-head"><span><TrendingUp size={14} /> MASTERY AT A GLANCE</span><small>This semester</small></div>
              <div className="walk-analytics-card"><div className="walk-score-ring"><span><strong>82%</strong><small>current</small></span></div><div className="walk-analytics-copy"><small>YOUR TARGET</small><strong>90%</strong><span>Steady progress, one week at a time.</span></div></div>
              <svg className="walk-analytics-chart" viewBox="0 0 360 70" role="img" aria-label="A rising study progress trend"><path d="M2 58 C40 55 50 44 86 47 S128 36 158 40 S197 22 225 29 S265 14 292 20 S330 7 358 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" pathLength="1" /></svg>
              <div className="walk-insight-line"><CheckCircle2 size={14} /> See which subjects are moving toward your goal.</div>
            </>}
          </m.div>
        </div>

        <div className="walkthrough-footer">
          <button type="button" className="walkthrough-back" onClick={() => setActiveStep(step => Math.max(0, step - 1))} disabled={activeStep === 0}>Back</button>
          <div className="walkthrough-dots" aria-label={`Step ${activeStep + 1} of 3`}>{[0, 1, 2].map(index => <button key={index} type="button" aria-label={`Go to step ${index + 1}`} aria-current={activeStep === index ? 'step' : undefined} className={activeStep === index ? 'active' : ''} onClick={() => setActiveStep(index)} />)}</div>
          {activeStep < 2 ? (
            <button type="button" className="walkthrough-next" onClick={() => setActiveStep(step => Math.min(2, step + 1))}>Next <ArrowRight size={15} /></button>
          ) : (
            <button type="button" className="walkthrough-next" onClick={() => { onClose(); onRegister() }}>Get Started <ArrowRight size={15} /></button>
          )}
        </div>
      </DialogContent>}
    </Dialog>
  )
}

/* ── Main Landing Page Component ────────────────────────── */

export default function LandingPage({ onLogin, onRegister }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [demoModalOpen, setDemoModalOpen] = useState(false)
  const demoOpenerRef = useRef(null)
  const rootRef = useRef(null)
  const heroRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const laptopParallax = useTransform(heroProgress, [0, 1], [0, 28])

  const closeMenu = () => setMobileMenuOpen(false)
  const openDemo = event => { demoOpenerRef.current = event.currentTarget; setDemoModalOpen(true) }
  const closeDemo = () => {
    setDemoModalOpen(false)
    requestAnimationFrame(() => demoOpenerRef.current?.focus())
  }

  /* Reveal animations observer */
  useEffect(() => {
    const el = rootRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    el.classList.add('motion-ready')

    const items = el.querySelectorAll('.sb-reveal')
    if (!('IntersectionObserver' in window)) {
      items.forEach(node => node.classList.add('is-visible'))
      return
    }

    let fallbackTimer
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    items.forEach(node => observer.observe(node))
    // If a browser pauses intersection callbacks during restore or a fast hash jump,
    // reveal the remaining copy after a short delay instead of leaving it hidden.
    fallbackTimer = window.setTimeout(() => {
      items.forEach(node => node.classList.add('is-visible'))
      observer.disconnect()
    }, 8000)
    return () => {
      window.clearTimeout(fallbackTimer)
      observer.disconnect()
    }
  }, [])

  return (
    <LazyMotion features={domAnimation}>
    <div className="studybridge-landing" ref={rootRef}>

      {/* ── 1. STICKY NAVBAR ─────────────────────────────────── */}
      <header className="sb-header">
        <div className="sb-header-inner">
          <a href="#top" className="sb-brand" aria-label="StudyBridge Home" onClick={closeMenu}>
            <StudyBridgeLogoMark />
            <strong className="sb-brand-name">StudyBridge</strong>
          </a>

          <Button className="sb-mobile-cta" variant="header" onClick={onRegister}>
            Get Started <ArrowRight size={13} />
          </Button>

          <button
            className="sb-menu-toggle"
            onClick={() => setMobileMenuOpen(val => !val)}
            aria-label={mobileMenuOpen ? 'Close Navigation' : 'Open Navigation'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav className={`sb-nav ${mobileMenuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#pricing" onClick={closeMenu}>Pricing</a>
            <a href="#story" onClick={closeMenu}>Story</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>

            <div className="sb-nav-actions">
              <button
                className="sb-login-link"
                onClick={() => { closeMenu(); onLogin() }}
              >
                Log in
              </button>
              <Button
                variant="header"
                onClick={() => { closeMenu(); onRegister() }}
              >
                Get Started Free <ArrowRight size={14} />
              </Button>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* ── 2. HERO SECTION ─────────────────────────────────── */}
        <section className="sb-hero-section" id="top" ref={heroRef}>
          <div className="sb-hero-container">
            {/* Left Column: Hero Copy */}
            <m.div className="sb-hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.72, ease: [0.2, 0.7, 0.25, 1] }}>
              <m.div className="hero-pill-badge" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.5 }}>
                <span className="hero-pill-dot" />
                <span>YOUR ACADEMIC COMPANION</span>
              </m.div>

              <m.h1 className="hero-headline" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.64, ease: [0.2, 0.7, 0.25, 1] }}>
                Study Smarter.<br />
                Know <span className="teal-text">What's Next.</span>
              </m.h1>

              <m.p className="hero-subtext" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.56 }}>
                StudyBridge is your personal academic operating system. Track your progress,
                plan your study time, and get AI-powered guidance to reach your goals.
              </m.p>

              <m.div className="hero-actions-row" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34, duration: 0.52 }}>
                <Button onClick={onRegister}>
                  Get Started Free <ArrowRight size={16} />
                </Button>
                <Button
                  variant="secondary"
                  onClick={openDemo}
                >
                  <span className="play-icon-circle"><Play size={12} fill="currentColor" /></span>
                  Watch Demo
                </Button>
              </m.div>

              {/* 4-Item Feature Ribbon directly under actions */}
              <m.div className="hero-ribbon-grid" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.48, duration: 0.6 }}>
                {benefitRibbon.map(({ icon: Icon, title, desc }) => (
                  <div className="ribbon-item" key={title}>
                    <span className="ribbon-icon-box">
                      <Icon size={16} />
                    </span>
                    <div className="ribbon-text">
                      <strong>{title}</strong>
                      <small>{desc}</small>
                    </div>
                  </div>
                ))}
              </m.div>
            </m.div>

            {/* Right Column: Angled 3D Laptop Mockup */}
            <m.div className="sb-hero-visual" initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, delay: 0.18, ease: [0.2, 0.7, 0.25, 1] }}>
              <m.div style={reduceMotion ? undefined : { y: laptopParallax }}>
                <HeroLaptopMockup />
              </m.div>
            </m.div>
          </div>
        </section>

        {/* ── 3. WHY STUDYBRIDGE (ACADEMIC JOURNEY) ────────────── */}
        <section className="sb-why-section" id="about">
          <div className="sb-why-container">
            {/* Left Column: Copy & Checklist */}
            <div className="sb-why-copy sb-reveal">
              <span className="section-pill">WHY STUDYBRIDGE</span>
              <h2 className="section-headline">
                Your entire academic<br />journey, in one place.
              </h2>
              <p className="section-subtext">
                From daily tasks to long-term goals, StudyBridge helps you stay organized,
                understand your performance, and make smarter decisions about your studies.
              </p>

              <ul className="why-checklist">
                {whyChecklist.map(item => (
                  <li key={item}>
                    <span className="check-badge">
                      <Check size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: structured product showcase */}
            <div className="sb-why-cards sb-reveal">
              {/* Next Best Action Card */}
              <div className="why-nba-card">
                <div className="nba-card-top">
                  <span className="nba-card-kicker"><Sparkles size={13} /> Next Best Action</span>
                </div>
                <h3 className="nba-card-title">Advanced Functions</h3>
                <h4 className="nba-card-subtitle">Transformations</h4>
                <div className="nba-card-tags">
                  <span className="nba-tag-time"><Clock size={11} /> 45 min</span>
                  <span className="nba-tag-pri">High priority</span>
                </div>
                <p className="nba-card-desc">
                  Your performance is below your target and you haven't practiced recently.
                </p>
                <button
                  className="nba-card-btn"
                  onClick={onRegister}
                >
                  Start Focus Session <ArrowRight size={13} />
                </button>
              </div>

              <div className="why-detail-grid">
                <div className="mini-status-card">
                  <div className="status-card-head">
                    <Calendar size={13} className="text-teal" />
                    <small>Upcoming Test</small>
                  </div>
                  <strong>Physics Test</strong>
                  <span className="status-sub">Oct 20 · 12 days left</span>
                  <div className="status-progress-track">
                    <div className="status-progress-fill" style={{ width: '45%' }} />
                  </div>
                  <small className="status-percent">45%</small>
                </div>

                <div className="mini-status-card">
                  <div className="status-card-head">
                    <Flame size={14} className="text-flame" />
                    <small>Study Streak</small>
                  </div>
                  <strong className="flame-digits">4 days</strong>
                  <span className="status-sub">Keep it going!</span>
                </div>

                <div className="why-progress-card">
                  <div className="progress-card-copy">
                    <span className="phone-badge">Overall Target</span>
                    <div className="phone-avg-row">
                      <strong>82%</strong>
                      <span className="phone-target-tag"><ArrowRight size={12} /> 90%</span>
                    </div>
                    <small className="phone-caption">Current average · target average</small>
                  </div>
                  <div className="phone-chart-wrap" aria-label="Trend line moving toward a 90 percent target">
                  <svg viewBox="0 0 160 65" className="phone-chart-svg" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="phone-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#116B58" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#116B58" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 53 C24 51 34 46 52 45 C70 44 76 32 93 34 C111 36 119 20 135 22 C146 23 151 13 160 9 L160 65 L0 65Z"
                      fill="url(#phone-grad)"
                    />
                    <path
                      className="why-trendline"
                      pathLength="1"
                      d="M0 53 C24 51 34 46 52 45 C70 44 76 32 93 34 C111 36 119 20 135 22 C146 23 151 13 160 9"
                      stroke="#116B58"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="1"
                      fill="none"
                    />
                    <circle cx="160" cy="9" r="4" fill="#116B58" />
                  </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. POWERFUL FEATURES (8-GRID) ───────────────────── */}
        <section className="sb-features-section" id="features">
          <div className="sb-section-header sb-reveal">
            <span className="section-pill">POWERFUL FEATURES</span>
            <h2 className="section-headline">Everything you need to succeed.</h2>
            <p className="section-subtext">
              Smart tools. Personalized guidance. Real progress.
            </p>
          </div>

          <div className="sb-features-grid">
            {featureCards.map(({ icon: Icon, color, title, description }) => (
              <SpotlightCard className="sb-reveal" key={title}>
                <span className={`feature-icon-circle ${color}`}>
                  <Icon size={20} />
                </span>
                <h3 className="feature-item-title">{title}</h3>
                <p className="feature-item-desc">{description}</p>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* ── 5. UNIQUE SCROLLING STORY ANIMATION ─────────────── */}
        <InteractiveStorySection />

        {/* ── 6. HOW IT WORKS & SIMPLE PRICING (SIDE BY SIDE) ─── */}
        <section className="sb-works-pricing-section" id="how-it-works">
          <div className="sb-works-pricing-container">
            {/* Left Column: How It Works */}
            <div className="sb-works-col sb-reveal">
              <span className="section-pill">HOW IT WORKS</span>
              <h2 className="section-headline">
                Get from where you are<br />
                to where you want to be.
              </h2>

              <div className="works-steps-flow">
                {howItWorksSteps.map(({ number, title, description }, idx) => (
                  <div className="step-flow-item" key={number}>
                    <div className="step-circle-badge">
                      <span>{number}</span>
                      {idx < howItWorksSteps.length - 1 && (
                        <span className="step-connector-line" aria-hidden="true" />
                      )}
                    </div>
                    <div className="step-content">
                      <h3 className="step-title">{title}</h3>
                      <p className="step-desc">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Simple Pricing */}
            <div className="sb-pricing-col sb-reveal" id="pricing">
              <span className="section-pill">SIMPLE PRICING</span>
              <h2 className="section-headline">
                Free to get started.<br />
                More power when you need it.
              </h2>

              <div className="pricing-cards-container">
                {/* Free Tier Card */}
                <div className="pricing-card card-free">
                  <div className="pricing-card-header">
                    <span className="pricing-tier-name">Free</span>
                    <p className="pricing-tier-sub">The essential tools to stay on track</p>
                  </div>

                  <ul className="pricing-feature-list">
                    {freeFeatures.map(f => (
                      <li key={f}>
                        <Check size={14} className="text-teal" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button className="pricing-cta-btn free-btn" onClick={onRegister}>
                    Get Started Free
                  </button>
                </div>

                {/* Pro Tier Card */}
                <div className="pricing-card card-pro">
                  <span className="pro-popular-badge">Most popular</span>

                  <div className="pricing-card-header">
                    <span className="pricing-tier-name">Pro</span>
                    <p className="pricing-tier-sub">Advanced AI + powerful insights.</p>
                  </div>

                  <ul className="pricing-feature-list">
                    {proFeatures.map(f => (
                      <li key={f}>
                        <Check size={14} className="text-teal" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button className="pricing-cta-btn pro-btn" onClick={onRegister}>
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 7. BOTTOM CTA BANNER ────────────────────────────── */}
        <BottomCtaSection onRegister={onRegister} />
      </main>

      {/* ── 8. FOOTER ────────────────────────────────────────── */}
      <footer className="sb-footer">
        <div className="sb-footer-container">
          <div className="footer-main-row">
            <div className="footer-brand-box">
              <a href="#top" className="sb-brand" aria-label="StudyBridge Home">
                <StudyBridgeLogoMark />
                <strong className="sb-brand-name">StudyBridge</strong>
              </a>
              <p className="footer-tagline">Study smarter. Know what's next.</p>
            </div>

            <nav className="footer-nav-links" aria-label="Footer navigation">
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#about">About</a>
              <a href="#story">Story</a>
              <a href="#how-it-works">How It Works</a>
              <button type="button" onClick={openDemo}>Contact</button>
            </nav>

            <div className="footer-actions">
              <div className="footer-legal-links">
                <button type="button" onClick={() => {}}>Privacy Policy</button>
                <button type="button" onClick={() => {}}>Terms of Service</button>
                <button type="button" onClick={onLogin}>Log in</button>
              </div>
              <button className="footer-pill-cta" onClick={onRegister}>
                Get Started Free <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="footer-copyright">
            <small>© {new Date().getFullYear()} StudyBridge. All rights reserved.</small>
          </div>
        </div>
      </footer>

      {/* Interactive Demo Modal */}
      <DemoInteractiveModal
        isOpen={demoModalOpen}
        onClose={closeDemo}
        onRegister={onRegister}
      />
    </div>
    </LazyMotion>
  )
}
