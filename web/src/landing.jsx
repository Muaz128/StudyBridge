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
  RotateCcw,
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
              <div className="disp-sidebar">
                <div className="disp-nav-item active"><Compass size={12} /><span>Dashboard</span></div>
                <div className="disp-nav-item"><Calendar size={12} /><span>Today</span></div>
                <div className="disp-nav-item"><CalendarDays size={12} /><span>Planner</span></div>
                <div className="disp-nav-item"><BookOpen size={12} /><span>Subjects</span></div>
                <div className="disp-nav-item"><Focus size={12} /><span>Practice</span></div>
                <div className="disp-nav-item"><Clock size={12} /><span>Focus</span></div>
                <div className="disp-nav-item"><BarChart3 size={12} /><span>Progress</span></div>
                <div className="disp-nav-item"><Sparkles size={12} /><span>AI Coach</span></div>
              </div>

              {/* Main App Content */}
              <div className="disp-main">
                <div className="disp-greeting">
                  <h2>Good morning.</h2>
                  <p>Here's what needs attention to stay on track today.</p>
                </div>

                {/* Next Best Action Card */}
                <div className="disp-nba-card">
                  <div className="disp-nba-header">
                    <span className="disp-nba-tag">Next Best Action</span>
                    <Sparkles size={12} className="disp-sparkle" />
                  </div>
                  <div className="disp-nba-body">
                    <div className="disp-nba-title">Physics - Forces</div>
                    <div className="disp-nba-meta">
                      <span className="disp-badge-time"><Clock size={10} /> 45 min</span>
                      <span className="disp-badge-pri">High priority</span>
                    </div>
                  </div>
                  <button className="disp-focus-btn" type="button" tabIndex={-1}>
                    Start Focus Session <ArrowRight size={11} />
                  </button>
                </div>

                {/* 4 Quick Stat Cards */}
                <div className="disp-stats-row">
                  <div className="disp-stat-card">
                    <span className="disp-stat-num">3</span>
                    <span className="disp-stat-label">Tasks remaining</span>
                  </div>
                  <div className="disp-stat-card">
                    <span className="disp-stat-num">2h 15m</span>
                    <span className="disp-stat-label">Study time</span>
                  </div>
                  <div className="disp-stat-card">
                    <span className="disp-stat-num">73%</span>
                    <span className="disp-stat-label">Completion</span>
                  </div>
                  <div className="disp-stat-card">
                    <span className="disp-stat-num">4 days</span>
                    <span className="disp-stat-label">Consistency</span>
                  </div>
                </div>

                {/* Today's Plan list */}
                <div className="disp-plan-preview">
                  <div className="disp-plan-header">
                    <strong>Today's Plan</strong>
                    <span>3 tasks left</span>
                  </div>
                  <div className="disp-plan-items">
                    <div className="disp-plan-row">
                      <span className="disp-check-box" />
                      <div className="disp-plan-info">
                        <span>Advanced Functions</span>
                        <small>Transformations review</small>
                      </div>
                      <span className="disp-plan-tag teal">25 min</span>
                    </div>
                    <div className="disp-plan-row">
                      <span className="disp-check-box" />
                      <div className="disp-plan-info">
                        <span>Physics</span>
                        <small>Practice problem set #3</small>
                      </div>
                      <span className="disp-plan-tag sage">45 min</span>
                    </div>
                  </div>
                </div>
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
  const storyContainerRef = useRef(null)
  const storyTriggerRef = useRef(null)

  /* GSAP ScrollTrigger Scrubbing Setup */
  useEffect(() => {
    const container = storyContainerRef.current
    if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let disposed = false
    let triggerInstance = null
    let mediaContext = null

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([gsapModule, triggerModule]) => {
        if (disposed) return
        const { gsap } = gsapModule
        gsap.registerPlugin(triggerModule.ScrollTrigger)

        mediaContext = gsap.matchMedia()
        mediaContext.add('(min-width: 901px) and (min-height: 900px)', () => {
          // Pin only when the whole story fits below the sticky navigation.
          // Smaller screens retain clickable chapter tabs without a long spacer.
          if (container.offsetHeight > window.innerHeight - 96) return undefined
          let lastChapter = -1
          triggerInstance = triggerModule.ScrollTrigger.create({
            trigger: container,
            start: 'top top+=72',
            end: '+=720',
            pin: true,
            anticipatePin: 1,
            scrub: 0.65,
            invalidateOnRefresh: true,
            onUpdate: self => {
              const chapterIndex = Math.min(
                Math.floor(self.progress * storyChapters.length),
                storyChapters.length - 1
              )
              if (chapterIndex !== lastChapter) {
                lastChapter = chapterIndex
                setActiveChapter(chapterIndex)
              }
            }
          })
          storyTriggerRef.current = triggerInstance
          return () => {
            triggerInstance?.kill()
            triggerInstance = null
            storyTriggerRef.current = null
          }
        })
      }
    ).catch(() => {
      // Keep the story's chapter controls usable if the optional animation chunk fails to load.
      storyTriggerRef.current = null
    })

    return () => {
      disposed = true
      storyTriggerRef.current = null
      mediaContext?.revert()
      triggerInstance?.kill()
    }
  }, [])

  const selectChapter = index => {
    setActiveChapter(index)
    const trigger = storyTriggerRef.current
    if (!trigger) return
    const progress = (index + 0.5) / storyChapters.length
    trigger.scroll(trigger.start + (trigger.end - trigger.start) * progress)
    trigger.update()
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
          <div className="story-chapter-tabs" role="tablist" aria-label="Story Chapters">
            {storyChapters.map((chapter, i) => (
              <button
                key={chapter.id}
                role="tab"
                aria-selected={activeChapter === i}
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
          <div
            className="story-scrub-fill"
            style={{ width: `${((activeChapter + 1) / storyChapters.length) * 100}%` }}
          />
        </div>

        {/* 2-Column Split: Narrative on Left, Animated Interactive Stage on Right */}
        <div className="story-interactive-grid">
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
              <span className="hint-scroll-wheel">
                <i />
              </span>
              <span>Scroll page or click tabs to explore the story</span>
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
                      <span className="timer-mode-tag">DEEP WORK POMODORO</span>
                      <strong className="timer-digits">25:00</strong>
                      <span className="timer-subject-pill">Physics · Forces & Motion</span>
                    </div>
                  </div>
                  <div className="focus-cards-stack">
                    <div className="focus-pill-card active">
                      <span className="focus-pulse-dot" />
                      <div>
                        <strong>Distraction Blocker Engaged</strong>
                        <small>Notifications silenced across 12 social tabs</small>
                      </div>
                    </div>
                    <div className="focus-pill-card">
                      <Brain size={16} className="text-teal" />
                      <div>
                        <strong>Current Single Goal</strong>
                        <small>Solve 4 free-body mechanics equations</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Act 2: AI Coach Adaptation */}
            {activeChapter === 2 && (
              <div className="stage-scene scene-ai animate-fade-in">
                <div className="ai-coach-chat-stage">
                  <div className="ai-chat-bubble ai-agent-bubble">
                    <div className="ai-bubble-head">
                      <span className="ai-avatar-icon"><Sparkles size={12} /></span>
                      <strong>StudyBridge AI Coach</strong>
                      <span className="ai-timestamp">Just now</span>
                    </div>
                    <p>
                      I noticed you took 4 minutes on the Tension Force problem set. 
                      Let's do a 5-minute targeted refresher before tomorrow's quiz!
                    </p>
                  </div>

                  <div className="ai-diagnostic-card">
                    <div className="diag-header">
                      <span>Concept Diagnostics</span>
                      <span className="diag-score-tag">Needs Polish</span>
                    </div>
                    <div className="diag-bars">
                      <div className="diag-item">
                        <span>Newton's 2nd Law</span>
                        <div className="diag-bar-track"><i style={{ width: '92%' }} /></div>
                        <b>92%</b>
                      </div>
                      <div className="diag-item">
                        <span>Friction & Incline</span>
                        <div className="diag-bar-track"><i className="accent" style={{ width: '64%' }} /></div>
                        <b className="accent-text">64%</b>
                      </div>
                    </div>
                    <div className="diag-action-bar">
                      <button className="diag-apply-btn" type="button">
                        <Sparkles size={12} /> Add 3 Flashcards to Tomorrow's Plan
                      </button>
                    </div>
                  </div>
                </div>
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
                      <span className="milestone-kicker">SEMESTER MILESTONE</span>
                      <h3>Target GPA Surpassed!</h3>
                      <p>You maintained an 88%+ average across 5 consecutive weeks.</p>
                    </div>
                  </div>

                  <div className="milestone-metrics-grid">
                    <div className="metric-box">
                      <small>Current Term Avg</small>
                      <strong>91%</strong>
                      <span className="trend-pos"><TrendingUp size={12} /> +17% vs start</span>
                    </div>
                    <div className="metric-box">
                      <small>Study Streak</small>
                      <strong className="flame-text"><Flame size={20} /> 5 Days</strong>
                      <span className="streak-sub">Personal Best</span>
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
  const [timerSeconds, setTimerSeconds] = useState(1500)
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(sec => (sec > 0 ? sec - 1 : 0))
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [isRunning])

  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, '0')
  const seconds = String(timerSeconds % 60).padStart(2, '0')

  return (
    <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose() }}>
      {isOpen && <DialogContent className="demo-modal-dialog" overlayClassName="demo-modal-backdrop">
        <DialogClose asChild>
          <button type="button" className="demo-modal-close" aria-label="Close interactive demo">
          <X size={20} />
          </button>
        </DialogClose>

        <span className="section-pill">INTERACTIVE PREVIEW</span>
        <DialogTitle asChild><h2 id="demo-title" className="demo-modal-h2">Experience StudyBridge Live</h2></DialogTitle>
        <DialogDescription asChild><p className="demo-modal-desc">
          Test drive the Focus Session module right here. Notice the clean, distraction-free atmosphere.
        </p></DialogDescription>

        {/* Live Timer Sandbox */}
        <div className="demo-timer-sandbox">
          <div className="demo-timer-display">
            <span className="demo-timer-label">FOCUS TIME REMAINING</span>
            <div className="demo-timer-clock">{minutes}:{seconds}</div>
            <span className="demo-timer-task">Task: Calculus Review Set #4</span>
          </div>

          <div className="demo-timer-actions">
            <button
              className={`demo-timer-btn ${isRunning ? 'pause' : 'start'}`}
              onClick={() => setIsRunning(!isRunning)}
            >
              {isRunning ? 'Pause Session' : 'Start Focus Session'}
            </button>
            <button
              className="demo-timer-reset"
              onClick={() => { setIsRunning(false); setTimerSeconds(1500) }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Footer CTAs */}
        <div className="demo-modal-footer">
          <button className="landing-primary-btn" onClick={() => { onClose(); onRegister() }}>
            Get Started Free <ArrowRight size={15} />
          </button>
          <button className="demo-text-btn" onClick={onClose}>
            Back to landing page
          </button>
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
          {/* Watercolor misty mountain backdrop */}
          <MistyMountainVector />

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

            {/* Right Column: Layered Floating UI Cards */}
            <div className="sb-why-cards sb-reveal">
              {/* Floating AI Pill */}
              <div className="why-floating-pill">
                <Sparkles size={14} className="text-teal" />
                <span>Study smarter with AI</span>
              </div>

              {/* Next Best Action Card */}
              <div className="why-nba-card">
                <div className="nba-card-top">
                  <span className="nba-card-kicker">Next Best Action</span>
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

              {/* Upcoming Test & Study Streak bottom row */}
              <div className="why-bottom-cards-row">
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
              </div>

              {/* Mobile Phone Mockup Card with Trend Chart */}
              <div className="why-phone-card">
                <div className="phone-card-head">
                  <span className="phone-badge">Overall Target</span>
                  <div className="phone-avg-row">
                    <strong>82%</strong>
                    <span className="phone-target-tag">Target: 90%</span>
                  </div>
                  <small className="phone-caption">Current Average</small>
                </div>

                {/* Smooth ascending trend SVG graph */}
                <div className="phone-chart-wrap" aria-hidden="true">
                  <svg viewBox="0 0 160 65" className="phone-chart-svg" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="phone-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0f766e" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 52 C30 50, 50 42, 80 34 C110 26, 130 18, 160 10 L160 65 L0 65 Z"
                      fill="url(#phone-grad)"
                    />
                    <path
                      d="M0 52 C30 50, 50 42, 80 34 C110 26, 130 18, 160 10"
                      stroke="#0f766e"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <circle cx="160" cy="10" r="4" fill="#0f766e" />
                  </svg>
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
