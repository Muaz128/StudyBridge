import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthGate, signOutUser } from './auth'
import { db } from './firebase'
import { collection, doc, getDocs, onSnapshot, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore'
import { Activity, AlertCircle, ArrowRight, Award, BarChart3, Bell, BookOpen, Brain, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, Cloud, CloudOff, Focus, Goal, GraduationCap, Home, Lightbulb, LoaderCircle, Menu, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen, Play, Plus, RotateCcw, Search, Settings, Sparkles, Target, TimerReset, Trash2, Trophy, X } from 'lucide-react'
import './tailwind.css'
import './styles.css'
import './settings.css'
import CoachChat from './coachChat'

const localToday = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
const today = localToday()
const initialData = {
  tasks: [],
  subjects: [],
  assessments: [],
  goals: [],
  sessions: [],
  profile: { grade: '', school: '', graduation: '', target: '' }
}
const navSections = [
  { title: 'Main', items: [['home', Home, 'Dashboard'], ['today', CheckCircle2, 'Today'], ['planner', CalendarDays, 'Planner'], ['calendar', CalendarDays, 'Calendar']] },
  { title: 'Study', items: [['subjects', BookOpen, 'Subjects'], ['practice', Brain, 'Practice'], ['focus', Focus, 'Focus']] },
  { title: 'Track', items: [['progress', BarChart3, 'Progress'], ['insights', Activity, 'Insights'], ['goals', Goal, 'Goals']] },
  { title: 'Guidance', items: [['coach', Sparkles, 'Study Coach']] }
]
const subjectTone = name => ({ Mathematics: 'teal', Physics: 'orange', English: 'green', Chemistry: 'purple' }[name] || 'teal')
const fmtDate = value => new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const greeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening' }
function loadAcademicData(storeKey, userId) {
  try {
    const saved = localStorage.getItem(storeKey)
    if (saved) {
      const parsed = JSON.parse(saved)
      return { ...initialData, ...parsed, profile: { ...initialData.profile, ...(parsed.profile || {}) } }
    }
    const legacy = JSON.parse(localStorage.getItem(`studybridge-tasks-${userId}`) || '[]')
    if (legacy.length) return { ...initialData, tasks: legacy.map(task => ({ ...task, due: task.due || today, priority: task.priority || 'Medium', status: task.status || (task.done ? 'Completed' : 'Not started'), time: task.time || 30 })) }
  } catch { /* Start from an empty workspace when saved data cannot be read. */ }
  return initialData
}

function normalizeCloudTask(item) {
  const value = item.data()
  return { id: item.id, title: value.title || 'Untitled task', subject: value.subject || '', topic: value.topic || '', time: value.estimatedMinutes || value.time || 30, due: value.due || today, at: value.at || '', kind: value.kind || 'task', priority: value.priority || 'Medium', status: value.status || (value.completed ? 'Completed' : 'Not started'), description: value.description || '' }
}

function mergeTasks(cloudTasks, localTasks) {
  const merged = new Map()
  cloudTasks.forEach(task => merged.set(task.id, task))
  localTasks.forEach(task => {
    const duplicate = [...merged.values()].some(item => item.id === task.id || (item.title === task.title && item.due === task.due && item.at === task.at))
    if (!duplicate) merged.set(task.id || `t${Date.now()}-${merged.size}`, task)
  })
  return [...merged.values()]
}

function App({ user }) {
  const storeKey = `studybridge-academic-${user.uid}`
  const [data, setData] = useState(() => loadAcademicData(storeKey, user.uid))
  const [cloudReady, setCloudReady] = useState(!db)
  const [syncStatus, setSyncStatus] = useState(db ? 'loading' : 'device')
  const syncRevision = useRef(0)
  const cloudWrite = useRef(Promise.resolve())
  const cloudReadyRef = useRef(!db)
  cloudReadyRef.current = cloudReady
  const [tab, setTab] = useState('home')
  const [dark, setDark] = useState(localStorage.getItem('studybridge-dark') === 'true')
  const [taskDialog, setTaskDialog] = useState(null)
  const [assessmentDialog, setAssessmentDialog] = useState(false)
  const [subjectDialog, setSubjectDialog] = useState(null)
  const [subjectToDelete, setSubjectToDelete] = useState(null)
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(`studybridge-sidebar-collapsed-${user.uid}`) === 'true')
  const [toast, setToast] = useState('')
  const [focusTask, setFocusTask] = useState(null)
  const [profileDialog, setProfileDialog] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  useEffect(() => { localStorage.setItem(storeKey, JSON.stringify(data)) }, [data, storeKey])
  useEffect(() => {
    if (!db) return undefined
    const userRef = doc(db, 'users', user.uid)
    let disposed = false
    let initializing = false
    const unsubscribe = onSnapshot(userRef, async snapshot => {
      if (disposed || snapshot.metadata.fromCache) return
      const userRecord = snapshot.exists() ? snapshot.data() : {}
      if (userRecord.academicData && typeof userRecord.academicData === 'object') {
        const cloudData = userRecord.academicData
        const normalized = { ...initialData, ...cloudData, profile: { ...initialData.profile, ...(cloudData.profile || {}) } }
        setData(current => JSON.stringify(current) === JSON.stringify(normalized) ? current : normalized)
        setCloudReady(true)
        setSyncStatus('saved')
        return
      }
      if (initializing) return
      initializing = true

      try {
        const oldTasks = await getDocs(collection(db, 'users', user.uid, 'tasks'))
        const localData = loadAcademicData(storeKey, user.uid)
        const migrated = {
          ...initialData,
          ...localData,
          tasks: mergeTasks(oldTasks.docs.map(normalizeCloudTask), localData.tasks || []),
          profile: Object.fromEntries(Object.keys(initialData.profile).map(key => [key, localData.profile?.[key] || userRecord[key] || '']))
        }
        if (disposed) return
        await setDoc(userRef, { academicData: migrated, updatedAt: serverTimestamp() }, { merge: true })
        if (disposed) return
        setData(migrated)
        setCloudReady(true)
        setSyncStatus('saved')
      } catch {
        if (disposed) return
        setCloudReady(true)
        setSyncStatus('error')
      }
    }, () => {
      if (!disposed) {
        setCloudReady(true)
        setSyncStatus('error')
      }
    })
    return () => { disposed = true; unsubscribe() }
  }, [user.uid])
  useEffect(() => {
    if (!db || !cloudReady) return undefined
    const revision = ++syncRevision.current
    setSyncStatus('saving')
    cloudWrite.current = setDoc(doc(db, 'users', user.uid), { academicData: data, updatedAt: serverTimestamp() }, { merge: true })
    cloudWrite.current
      .then(() => { if (revision === syncRevision.current) setSyncStatus('saved') })
      .catch(() => { if (revision === syncRevision.current) setSyncStatus('error') })
  }, [data, cloudReady, user.uid])
  useEffect(() => { document.body.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('studybridge-dark', dark) }, [dark])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 2800); return () => clearTimeout(id) }, [toast])
  const update = (key, value) => setData(current => ({ ...current, [key]: value }))
  const saveBeforeLogout = async () => {
    if (db && !cloudReadyRef.current) await new Promise(resolve => {
      const deadline = Date.now() + 2500
      const waitForCloud = () => cloudReadyRef.current || Date.now() >= deadline ? resolve() : setTimeout(waitForCloud, 100)
      waitForCloud()
    })
    await Promise.race([cloudWrite.current.catch(() => {}), new Promise(resolve => setTimeout(resolve, 2500))])
    await signOutUser()
  }
  const toggleSidebar = () => setSidebarCollapsed(value => {
    const next = !value
    localStorage.setItem(`studybridge-sidebar-collapsed-${user.uid}`, String(next))
    return next
  })
  const tasks = data.tasks || initialData.tasks
  const activeTasks = tasks.filter(task => task.status !== 'Completed')
  const searchResults = search.trim() ? [
    ...data.subjects.filter(item => item.name.toLowerCase().includes(search.toLowerCase())).map(item => ({ label: item.name, detail: 'Subject', kind: 'subjects', value: item })),
    ...tasks.filter(item => item.title.toLowerCase().includes(search.toLowerCase())).map(item => ({ label: item.title, detail: `${item.subject} · Task`, kind: 'today', value: item })),
    ...data.subjects.flatMap(item => item.topics.filter(topic => topic.name.toLowerCase().includes(search.toLowerCase())).map(topic => ({ label: topic.name, detail: `${item.name} · Topic`, kind: 'subjects', value: item }))),
    ...data.assessments.filter(item => item.title.toLowerCase().includes(search.toLowerCase())).map(item => ({ label: item.title, detail: `${item.subject} · Assessment`, kind: 'planner', value: item }))
  ].slice(0, 6) : []
  const recommended = useMemo(() => {
    const ranked = data.subjects.map(subject => {
      const weakest = subject.topics.slice().sort((a, b) => a.mastery - b.mastery)[0]
      const assessment = data.assessments.filter(item => item.subject === subject.name && item.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
      const days = assessment ? Math.ceil((new Date(`${assessment.date}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000) : 30
      const urgency = assessment && days >= 0 ? Math.max(0, 14 - days) * 1.1 + (100 - assessment.prep) * .12 : 0
    return { subject, weakest, score: (subject.target - subject.grade) * 1.4 + (100 - (weakest?.mastery || 75)) * .42 + urgency, assessment, days }
    }).sort((a, b) => b.score - a.score)
    const pick = ranked[0]
    const task = pick ? activeTasks.find(item => item.subject === pick.subject.name) || activeTasks[0] : activeTasks[0]
    if (!pick && !task) return { subject: '', topic: '', minutes: 25, reason: '' }
    return { subject: pick?.subject.name || task?.subject || 'Your next step', topic: task?.topic || pick?.weakest?.name || task?.title || 'Study session', minutes: task?.time || 25, priority: pick?.assessment && pick.days <= 3 || pick?.score > 45 ? 'High' : task?.priority || 'Suggested', reason: pick?.assessment ? `Your ${pick.subject.name} target and topic mastery need attention, and ${pick.assessment.title} is coming up ${Math.max(0, pick.days)} days from now.` : task ? 'This task is in your plan. Start with a short focused session.' : 'Add a subject or task to get a personalized recommendation.' }
  }, [data.subjects, data.assessments, activeTasks])
  const saveTask = task => {
    const next = { ...task, id: task.id || `t${Date.now()}`, status: task.status || 'Not started' }
    update('tasks', task.id ? tasks.map(item => item.id === task.id ? next : item) : [...tasks, next])
    setTaskDialog(null); setToast(task.id ? 'Task updated' : 'Task added to your plan')
  }
  const toggleTask = task => {
    update('tasks', tasks.map(item => item.id === task.id ? { ...item, status: item.status === 'Completed' ? 'Not started' : 'Completed' } : item))
    setToast(task.status === 'Completed' ? 'Task reopened' : 'Task complete — nice work')
  }
  const deleteTask = id => { update('tasks', tasks.filter(task => task.id !== id)); setToast('Task deleted') }
  const rescheduleTask = (id, changes) => {
    const task = tasks.find(item => item.id === id)
    if (!task) return
    const next = { ...task, ...changes }
    update('tasks', tasks.map(item => item.id === id ? next : item))
    setToast('Calendar event updated')
  }
  const resetDashboard = async () => {
    const resetPendingKey = `studybridge-reset-pending-${user.uid}`
    let cloudReset = true
    if (db) {
      try {
        const taskCollection = collection(db, 'users', user.uid, 'tasks')
        const snapshot = await getDocs(taskCollection)
        if (snapshot.metadata.fromCache) throw new Error('offline-cache')
        for (let start = 0; start < snapshot.docs.length; start += 450) {
          const batch = writeBatch(db)
          snapshot.docs.slice(start, start + 450).forEach(task => batch.delete(task.ref))
          await batch.commit()
        }
        localStorage.removeItem(resetPendingKey)
      } catch {
        cloudReset = false
        localStorage.setItem(resetPendingKey, 'true')
      }
    }

    const clearedData = JSON.parse(JSON.stringify(initialData))
    localStorage.setItem(storeKey, JSON.stringify(clearedData))
    localStorage.removeItem(`studybridge-tasks-${user.uid}`)
    setData(clearedData)
    setSelectedSubject(null)
    setSubjectToDelete(null)
    setFocusTask(null)
    setTaskDialog(null)
    setAssessmentDialog(false)
    setSubjectDialog(null)
    setTab('home')
    setToast(cloudReset ? 'Study dashboard cleared' : 'Dashboard cleared here; cloud cleanup will retry when online')
    return true
  }
  const deleteSubject = subject => {
    const detachedTasks = tasks.map(task => task.subject === subject.name ? { ...task, subject: '', topic: '' } : task)
    update('subjects', data.subjects.filter(item => item.name !== subject.name))
    update('assessments', data.assessments.filter(item => item.subject !== subject.name))
    update('tasks', detachedTasks)
    setSelectedSubject(null)
    setSubjectToDelete(null)
    setToast(`${subject.name} removed; its tasks were kept in your plan`)
  }
  const startFocus = task => { setFocusTask(task || { title: recommended.topic, subject: recommended.subject, time: recommended.minutes, topic: recommended.topic }); setTab('focus') }
  const finishSession = minutes => {
    update('sessions', [...(data.sessions || []), { id: `s${Date.now()}`, minutes, date: today, subject: focusTask?.subject || recommended.subject, topic: focusTask?.topic || recommended.topic }])
    setFocusTask(null); setToast('Focus session saved to your progress')
  }
  const assessmentSave = item => { update('assessments', [...data.assessments, { ...item, id: `a${Date.now()}`, prep: 0 }]); setAssessmentDialog(false); setToast('Assessment added') }
  const currentName = user.displayName?.split(' ')[0] || 'Muaz'
  const notifications = [
    ...data.assessments.filter(item => item.date >= today).map(item => ({ id: `assessment-${item.id}`, title: item.title, detail: `${item.subject} · due ${fmtDate(item.date)}`, date: item.date, tab: 'planner' })),
    ...tasks.filter(item => item.status !== 'Completed' && item.due >= today).map(item => ({ id: `task-${item.id}`, title: item.title, detail: `${item.subject || 'Study task'} · due ${fmtDate(item.due)}`, date: item.due, tab: 'today' }))
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
  const weakestTopic = data.subjects.flatMap(subject => subject.topics.map(topic => ({ ...topic, subject: subject.name }))).sort((a, b) => a.mastery - b.mastery)[0]
  const hasWorkspaceData = data.tasks.length + data.subjects.length + data.assessments.length + data.goals.length + data.sessions.length > 0
  const syncLabels = { loading: 'Connecting to your account', saving: 'Saving your account data', saved: 'Saved to your account', device: 'Saved on this device only', error: 'Account sync unavailable; saved on this device' }
  const SyncIcon = syncStatus === 'saved' ? Cloud : syncStatus === 'device' || syncStatus === 'error' ? CloudOff : LoaderCircle
  const nav = <>{navSections.map(section => <div className="nav-section" key={section.title}><span className="nav-label">{section.title}</span>{section.items.map(([id, Icon, label]) => <button key={id} title={sidebarCollapsed ? label : undefined} aria-label={sidebarCollapsed ? label : undefined} className={`nav-item ${tab === id ? 'active' : ''}`} onClick={() => { setTab(id); setMobileMenu(false) }}><Icon size={17} strokeWidth={1.8} /><span className="nav-item-label">{label}</span>{id === 'coach' && <span className="nav-new">AI</span>}</button>)}</div>)}</>
  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}><div className="sidebar-brand-row"><Brand /><button type="button" className="sidebar-collapse-toggle" onClick={toggleSidebar} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button></div><div className="sidebar-nav">{nav}</div><div className="sidebar-bottom"><button title={sidebarCollapsed ? 'Help' : undefined} aria-label={sidebarCollapsed ? 'Help' : undefined} className={`nav-item ${tab === 'help' ? 'active' : ''}`} onClick={() => { setTab('help'); setMobileMenu(false) }}><Circle size={17} /><span className="nav-item-label">Help</span></button><button title={sidebarCollapsed ? 'Settings' : undefined} aria-label={sidebarCollapsed ? 'Settings' : undefined} className={`nav-item ${tab === 'settings' ? 'active' : ''}`} onClick={() => { setTab('settings'); setMobileMenu(false) }}><Settings size={17} /><span className="nav-item-label">Settings</span></button><button className="profile-chip" onClick={() => { setTab('settings'); setMobileMenu(false) }} title={sidebarCollapsed ? `${user.displayName || 'Student'} · ${data.profile.grade} · Profile` : undefined} aria-label={sidebarCollapsed ? 'Open profile settings' : undefined}><span>{currentName[0]}</span><strong>{user.displayName || 'Student'}</strong><small>{data.profile.grade} · Profile</small><MoreHorizontal size={17} /></button></div></aside>
    {mobileMenu && <button className="drawer-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <main className="main"><header className="topbar"><button className="icon-button menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Open navigation"><Menu size={20} /></button><Brand className="mobile-brand" /><div className="search-wrap"><label className="global-search"><Search size={16} /><input placeholder="Search subjects, topics, tasks..." value={search} onChange={e => setSearch(e.target.value)} /><kbd>⌘ K</kbd></label>{search && <div className="search-results">{searchResults.length ? searchResults.map((result, index) => <button key={`${result.label}-${index}`} onClick={() => { setTab(result.kind); if (result.kind === 'subjects') setSelectedSubject(result.value); if (result.kind === 'today') setTaskDialog(result.value); setSearch('') }}><Search size={14} /><span><strong>{result.label}</strong><small>{result.detail}</small></span><ArrowRight size={13} /></button>) : <p>No matching subjects, topics, tasks, or assessments.</p>}</div>}</div><div className="top-actions"><span className={`sync-status ${syncStatus}`} title={syncLabels[syncStatus]} aria-live="polite"><SyncIcon size={15} className={syncStatus === 'loading' || syncStatus === 'saving' ? 'sync-spin' : ''} /><span>{syncStatus === 'saved' ? 'Saved' : syncStatus === 'saving' ? 'Saving…' : syncStatus === 'loading' ? 'Connecting…' : syncStatus === 'device' ? 'Device only' : 'Sync paused'}</span></span><span className="date-label">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span><div className="notification-wrap"><button className={`icon-button notification-button ${notificationOpen ? 'selected' : ''}`} onClick={() => setNotificationOpen(value => !value)} aria-label={`Notifications${notifications.length ? `, ${notifications.length} upcoming items` : ''}`} title="Upcoming items"><Bell size={17} />{notifications.length > 0 && <i className="notification-dot" />}</button>{notificationOpen && <div className="notification-popover"><div className="notification-heading"><strong>Coming up</strong><button onClick={() => setNotificationOpen(false)} aria-label="Close notifications"><X size={15} /></button></div>{notifications.length ? notifications.map(item => <button className="notification-item" key={item.id} onClick={() => { setTab(item.tab); setNotificationOpen(false) }}><span><CalendarDays size={15} /></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowRight size={13} /></button>) : <div className="notification-empty"><CheckCircle2 size={20} /><span>Nothing coming up yet.</span><small>Add a task or assessment and it will show here.</small></div>}</div>}</div><button className="icon-button" onClick={() => setDark(value => !value)} title="Toggle theme">{dark ? <span>☀</span> : <Moon size={17} />}</button><button className="avatar-small" onClick={() => setProfileDialog(true)}>{currentName[0]}</button></div></header>
      {tab === 'home' && (hasWorkspaceData ? <Dashboard name={currentName} data={data} tasks={tasks} recommended={recommended} onAdd={() => setTaskDialog({})} onTask={toggleTask} onEdit={task => setTaskDialog(task)} onDelete={deleteTask} onFocus={startFocus} onNav={setTab} onAssessment={() => setAssessmentDialog(true)} onSubject={subject => setSelectedSubject(subject)} /> : <EmptyDashboard name={currentName} onAdd={() => setTaskDialog({})} onSubjects={() => setTab('subjects')} />)}
      {tab === 'today' && <TaskPage title="Today" subtitle="A clear plan, one step at a time." tasks={tasks.filter(item => item.due === today || item.status !== 'Completed')} onAdd={() => setTaskDialog({})} onTask={toggleTask} onEdit={task => setTaskDialog(task)} onDelete={deleteTask} />}
      {(tab === 'planner' || tab === 'calendar') && <Planner tasks={tasks} subjects={data.subjects} onAdd={prefill => setTaskDialog(prefill || {})} onTask={toggleTask} onEdit={task => setTaskDialog(task)} onReschedule={rescheduleTask} onDelete={deleteTask} onAssessment={() => setAssessmentDialog(true)} assessments={data.assessments} />}
      {tab === 'subjects' && (selectedSubject ? <SubjectDetail subject={data.subjects.find(item => item.name === selectedSubject.name) || selectedSubject} onBack={() => setSelectedSubject(null)} onStart={startFocus} onEdit={subject => setSubjectDialog(subject)} onDelete={setSubjectToDelete} /> : <Subjects subjects={data.subjects} onSelect={setSelectedSubject} onAdd={() => setSubjectDialog({})} />)}
      {tab === 'practice' && (data.subjects.length ? <Practice subjects={data.subjects} onComplete={(subjectName, topicName, score) => { const subjects = data.subjects.map(subject => subject.name !== subjectName ? subject : { ...subject, topics: subject.topics.map(topic => topic.name === topicName ? { ...topic, mastery: Math.min(100, Math.round(topic.mastery * .6 + score * .4)) } : topic) }); update('subjects', subjects); setToast(`Practice result saved · ${score}%`) }} /> : <EmptyDataPage eyebrow="PRACTICE" title="Add a subject first" detail="Add a subject to get practice questions tailored to your courses." actionLabel="Add a subject" onAction={() => setTab('subjects')} />)}
      {tab === 'focus' && <FocusPage task={focusTask || { title: recommended.topic || 'Study session', subject: recommended.subject, time: recommended.minutes }} tasks={tasks} onStart={task => setFocusTask(task)} onTask={toggleTask} onFinish={finishSession} />}
      {tab === 'progress' && (data.subjects.length || data.sessions.length ? <Progress data={data} tasks={tasks} /> : <EmptyDataPage eyebrow="YOUR MOMENTUM" title="Progress starts with a session" detail="Log a focus session or add a subject to see your progress here." actionLabel="Start a focus session" onAction={() => setTab('focus')} />)}
      {tab === 'insights' && (data.subjects.length ? <Insights data={data} recommended={recommended} onFocus={startFocus} /> : <EmptyDataPage eyebrow="PATTERNS THAT HELP" title="Insights need a subject" detail="Add a subject and your grades or topic mastery to get useful study insights." actionLabel="Add a subject" onAction={() => setTab('subjects')} />)}
      {tab === 'goals' && <Goals data={data} onUpdate={goals => update('goals', goals)} />}
      {tab === 'coach' && <>{data.subjects.length || tasks.length ? <Coach data={data} recommended={recommended} onFocus={startFocus} onNav={setTab} /> : <EmptyDataPage eyebrow="PERSONALIZED GUIDANCE" title="Add study details for recommendations" detail="Nova is ready to chat. Add a subject or task to personalize the study suggestions." actionLabel="Add a subject" onAction={() => setTab('subjects')} />}<CoachChat user={user} recommended={recommended} weakest={weakestTopic} /></>}
      {tab === 'settings' && <SettingsPage user={user} profile={data.profile} dark={dark} onToggleDark={() => setDark(value => !value)} onLogout={saveBeforeLogout} onResetDashboard={resetDashboard} onSave={profile => { update('profile', profile); setToast('Settings saved') }} />}
      {tab === 'help' && <HelpPage onPlanner={() => setTab('planner')} onSubjects={() => setTab('subjects')} onFocus={() => setTab('focus')} />}
    </main>
    <nav className="mobile-nav">{[['home', Home, 'Home'], ['today', CheckCircle2, 'Today'], ['planner', CalendarDays, 'Plan'], ['subjects', BookOpen, 'Subjects'], ['focus', Focus, 'Focus']].map(([id, Icon, label]) => <button className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}><Icon size={19} /><span>{label}</span></button>)}</nav>
    {taskDialog && <TaskDialog task={taskDialog} subjects={data.subjects} onClose={() => setTaskDialog(null)} onSave={saveTask} />}
    {assessmentDialog && <AssessmentDialog subjects={data.subjects} onClose={() => setAssessmentDialog(false)} onSave={assessmentSave} />}
    {subjectDialog && <SubjectDialog subject={subjectDialog} onClose={() => setSubjectDialog(null)} onSave={subject => { const exists = data.subjects.some(item => item.name === subject.name); update('subjects', exists ? data.subjects.map(item => item.name === subject.name ? subject : item) : [...data.subjects, subject]); setSelectedSubject(subject); setSubjectDialog(null); setToast(exists ? 'Subject grades updated' : 'Subject added') }} />}
    {subjectToDelete && <ConfirmDialog title={`Delete ${subjectToDelete.name}?`} detail="This removes the subject, its topic mastery, and its assessments. Tasks linked to this subject will stay in your plan without a subject." confirmLabel="Delete subject" onClose={() => setSubjectToDelete(null)} onConfirm={() => deleteSubject(subjectToDelete)} />}
    {profileDialog && <ProfileDialog name={user.displayName || currentName} profile={data.profile} onSave={profile => { update('profile', profile); setProfileDialog(false); setToast('Profile saved') }} onClose={() => setProfileDialog(false)} />}
    {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
  </div>
}

function Brand({ className = '' }) { return <div className={`brand ${className}`}><span className="brand-mark"><span /></span><strong>StudyBridge</strong></div> }
function PageHeading({ eyebrow, title, subtitle, action }) { return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="subheading">{subtitle}</p></div>{action}</div> }
function SectionHead({ title, action }) { return <div className="section-head"><h2>{title}</h2>{action}</div> }
function Meter({ value, tone = 'teal' }) { return <div className="meter"><i className={tone} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div> }
function Dashboard({ name, data, tasks, recommended, onAdd, onTask, onEdit, onDelete, onFocus, onNav, onAssessment, onSubject }) {
  const open = tasks.filter(task => task.status !== 'Completed' && task.due === today)
  const remaining = tasks.filter(task => task.status !== 'Completed').length
  const weekStart = new Date(`${today}T12:00:00`)
  weekStart.setDate(weekStart.getDate() - 6)
  const weekStartKey = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`
  const weekSessions = (data.sessions || []).filter(session => session.date >= weekStartKey)
  const weekMinutes = weekSessions.reduce((sum, session) => sum + session.minutes, 0)
  const completedTasks = tasks.filter(task => task.status === 'Completed').length
  const taskCompletion = tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0
  const studyDays = new Set(weekSessions.map(session => session.date)).size
  const lowTopics = data.subjects.flatMap(subject => subject.topics.map(topic => ({ ...topic, subject: subject.name }))).sort((a, b) => a.mastery - b.mastery).slice(0, 3)
  const upcoming = data.assessments.filter(item => item.date >= today).slice().sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  if (!tasks.length && !data.subjects.length && !data.assessments.length && !data.goals.length && !data.sessions.length) {
    return <EmptyDashboard name={name} onAdd={onAdd} onSubjects={() => onNav('subjects')} />
  }
  return <div className="content dashboard-content"><PageHeading eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()} title={`${greeting()}, ${name}.`} subtitle="Here's what matters today." action={<button className="secondary-button" onClick={onAdd}><Plus size={16} /> Add task</button>} />
    <section className="next-action"><div className="action-copy"><span className="action-kicker"><Sparkles size={14} /> NEXT BEST ACTION</span><h2>{recommended.subject}</h2><h3>{recommended.topic}</h3><div className="action-meta"><span><Clock3 size={15} />{recommended.minutes} min recommended</span><span className="priority-dot" />{recommended.priority || 'Suggested'}</div><p>{recommended.reason}</p><button className="primary-button light-button" onClick={() => onFocus({ title: recommended.topic, topic: recommended.topic, subject: recommended.subject, time: recommended.minutes })}><Play size={15} fill="currentColor" /> Start focus session <ArrowRight size={15} /></button></div><div className="action-illustration"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><span className="orbit-core"><Target size={37} /></span><small>ONE STEP<br />FORWARD</small></div></section>
    <section className="quick-stats"><Stat icon={CheckCircle2} value={remaining} label="Tasks remaining" /><Stat icon={Clock3} value={`${Math.floor(weekMinutes / 60)}h ${weekMinutes % 60}m`} label="Focused this week" /><Stat icon={Activity} value={tasks.length ? `${taskCompletion}%` : '—'} label="Task completion" /><Stat icon={Trophy} value={`${studyDays} days`} label="Study days this week" /></section>
    <div className="dashboard-grid"><section className="panel today-panel"><SectionHead title="Today's plan" action={<button className="text-button" onClick={() => onNav('planner')}>Open planner <ChevronRight size={15} /></button>} /><div className="timeline">{open.length ? open.map(task => <TimelineTask key={task.id} task={task} onTask={onTask} onEdit={onEdit} onDelete={onDelete} />) : <div className="empty-inline"><CheckCircle2 size={20} /><span>You're clear for today. Add a task when you're ready.</span></div>}</div><button className="add-inline" onClick={onAdd}><Plus size={15} /> Add to today's plan</button></section>
      <section className="panel upcoming-panel"><SectionHead title="Upcoming" action={<button className="icon-subtle" onClick={onAssessment} aria-label="Add assessment"><Plus size={16} /></button>} />{upcoming.length ? upcoming.map(item => { const days = Math.ceil((new Date(`${item.date}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000); return <div className="assessment-row" key={item.id}><div className={`assessment-date ${days <= 3 && item.prep < 50 ? 'urgent' : ''}`}><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}</span></div><div className="assessment-info"><strong>{item.title}</strong><small>{item.subject} · {days <= 0 ? 'Today' : `${days} days left`}</small><Meter value={item.prep} tone={days <= 3 && item.prep < 50 ? 'red' : subjectTone(item.subject)} /></div><span className={`prep-value ${days <= 3 && item.prep < 50 ? 'danger' : ''}`}>{item.prep}%</span></div> }) : <div className="empty-inline"><CalendarDays size={18} /><span>No upcoming assessments. Add one when a date is set.</span></div>}<button className="text-button view-assessments" onClick={() => onNav('planner')}>View all assessments <ArrowRight size={14} /></button></section></div>
    <section className="subject-section"><SectionHead title="Your subjects" action={<button className="text-button" onClick={() => onNav('subjects')}>All subjects <ChevronRight size={15} /></button>} /><div className="subject-grid">{data.subjects.length ? data.subjects.slice(0, 3).map(subject => <button className="subject-card" key={subject.name} onClick={() => onSubject(subject)}><div className="subject-card-top"><span className={`subject-icon ${subject.color}`}><BookOpen size={17} /></span><span className="subject-arrow"><ArrowRight size={15} /></span></div><strong>{subject.name}</strong><div className="grade-line"><b>{subject.grade}%</b><span>current</span><span className="target-grade">Target {subject.target}%</span></div><Meter value={subject.progress} tone={subject.color} /><div className="subject-foot"><span>{subject.hours} this month</span><span>{subject.assignments} tasks</span></div></button>) : <div className="empty-inline"><BookOpen size={18} /><span>Add a subject to see your grades, targets, and topic progress here.</span></div>}</div></section>
    <div className="dashboard-grid lower-grid"><section className="panel week-panel"><SectionHead title="This week" action={<button className="text-button" onClick={() => onNav('progress')}>View progress <ArrowRight size={14} /></button>} /><div className="week-summary"><div><strong>{Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m</strong><span>focused study</span><small className="trend-up">{weekSessions.length} sessions logged</small></div><MiniChart sessions={weekSessions} /></div></section><section className="coach-teaser"><span className="coach-mark"><Sparkles size={17} /></span><p className="eyebrow">A NOTE FROM STUDY COACH</p><h3>{lowTopics[0]?.subject ? `${lowTopics[0].subject}: ${lowTopics[0].name} needs a little attention.` : 'Build your first study plan.'}</h3><p>{lowTopics[0] ? 'A quick practice session can help build confidence before the next assessment.' : 'Add a subject and topic to get personalized study suggestions.'}</p><button className="text-button" onClick={() => onNav('coach')}>See your study guidance <ArrowRight size={14} /></button></section></div>
    <div className="dashboard-grid dashboard-bottom-grid"><section className="attention-section"><SectionHead title="Topics to strengthen" action={<button className="text-button" onClick={() => onNav('insights')}>See insights <ArrowRight size={14} /></button>} /><div className="attention-grid">{lowTopics.length ? lowTopics.map(topic => <button type="button" className="attention-row" key={`${topic.subject}-${topic.name}`} onClick={() => onFocus({ title: topic.name, topic: topic.name, subject: topic.subject, time: 25 })}><span className={`tiny-subject ${subjectTone(topic.subject)}`} /><span className="attention-topic"><strong>{topic.name}</strong><small>{topic.subject}</small></span><span className="attention-score">{topic.mastery}%</span><Meter value={topic.mastery} tone={topic.mastery < 70 ? 'orange' : 'teal'} /></button>) : <div className="empty-inline"><BookOpen size={18} /><span>Add topics to a subject to see which areas could use practice.</span></div>}</div></section><section className="panel dashboard-goals"><SectionHead title="Your goals" action={<button className="text-button" onClick={() => onNav('goals')}>{data.goals.length ? 'View all' : 'Set a goal'} <ArrowRight size={14} /></button>} />{data.goals.length ? data.goals.slice(0, 3).map(goal => { const value = Math.min(100, Math.round((Number(goal.current) || 0) / Math.max(1, Number(goal.target) || 1) * 100)); return <div className="dashboard-goal-row" key={goal.id}><div><strong>{goal.title}</strong><span>{goal.current || 0}{goal.unit === 'h' ? 'h' : ''} of {goal.target}{goal.unit === 'h' ? 'h' : ` ${goal.unit}`}</span></div><b>{value}%</b><Meter value={value} /></div> }) : <div className="goal-empty"><Target size={18} /><span>Set a study goal to keep your weekly plan connected to what you want to achieve.</span><button className="text-button" onClick={() => onNav('goals')}>Create a goal <ArrowRight size={13} /></button></div>}</section></div>
  </div>
}
function Stat({ icon: Icon, value, label }) { return <div className="stat"><Icon size={17} /><strong>{value}</strong><span>{label}</span></div> }
function MiniChart({ sessions = [] }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T12:00:00`)
    date.setDate(date.getDate() - 6 + index)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1), minutes: sessions.filter(session => session.date === key).reduce((sum, session) => sum + session.minutes, 0) }
  })
  const maxMinutes = Math.max(...days.map(day => day.minutes), 1)
  return <div className="mini-chart">{days.map((day, index) => <div key={day.key}><i style={{ height: `${day.minutes ? Math.max(5, day.minutes / maxMinutes * 100) : 0}%` }} className={index === 6 && day.minutes ? 'highlight' : ''} /><small>{day.label}</small></div>)}</div>
}
function TimelineTask({ task, onTask, onEdit, onDelete }) { return <div className={`timeline-item ${task.status === 'Completed' ? 'completed' : ''}`}><span className="time-label">{task.at || 'Unscheduled'}</span><button className="timeline-check" onClick={() => onTask(task)} aria-label="Mark task complete">{task.status === 'Completed' ? <Check size={13} /> : <Circle size={16} />}</button><div className="timeline-detail"><strong>{task.subject}</strong><span>{task.title}</span><small>{task.time} min <i>·</i> {task.priority} priority</small></div><div className="task-actions"><button onClick={() => onEdit(task)} aria-label="Edit task"><MoreHorizontal size={17} /></button><button onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={14} /></button></div></div> }
function TaskPage({ title, subtitle, tasks, onAdd, onTask, onEdit, onDelete }) { const [filter, setFilter] = useState('All'); const [query, setQuery] = useState(''); const visible = tasks.filter(task => (filter === 'All' || task.status === filter) && task.title.toLowerCase().includes(query.toLowerCase())); return <div className="content"><PageHeading eyebrow="YOUR WORKSPACE" title={title} subtitle={subtitle} action={<button className="primary-button" onClick={onAdd}><Plus size={16} /> Add task</button>} /><div className="toolbar"><label className="search-field"><Search size={16} /><input placeholder="Find a task..." value={query} onChange={e => setQuery(e.target.value)} /></label><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Not started</option><option>In progress</option><option>Completed</option></select></div><section className="panel task-page-list"><SectionHead title={`${visible.length} tasks`} /><div className="timeline">{visible.length ? visible.map(task => <TimelineTask key={task.id} task={task} onTask={onTask} onEdit={onEdit} onDelete={onDelete} />) : <Empty title="No tasks match this view" detail="Try another filter or add a task to your plan." />}</div></section></div> }
function plannerDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function plannerMinutes(value) {
  const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return null
  let hour = Number(match[1]) % 12
  if (match[3].toUpperCase() === 'PM') hour += 12
  return hour * 60 + Number(match[2])
}

function plannerClock(minutes) {
  const hour24 = Math.floor(minutes / 60) % 24
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 || 12
  return `${hour12}:${String(minutes % 60).padStart(2, '0')} ${suffix}`
}

function Planner({ tasks, subjects, onAdd, onTask, onEdit, onReschedule, onDelete, onAssessment, assessments }) {
  const dayMinutes = 24 * 60
  const [view, setView] = useState('week')
  const [focusDate, setFocusDate] = useState(today)
  const [resizing, setResizing] = useState(null)
  const [newBlockPreview, setNewBlockPreview] = useState(null)
  const createPointer = useRef(null)
  const suppressSlotClick = useRef(false)
  const [clockNow, setClockNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setClockNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  const hours = Array.from({ length: 24 }, (_, index) => index)
  const selectedDate = new Date(`${focusDate}T12:00:00`)
  const weekStart = new Date(selectedDate)
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + index)
    return plannerDateKey(date)
  })
  const dates = view === 'day' ? [focusDate] : weekDates
  const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1, 12)
  const monthGridStart = new Date(monthStart)
  monthGridStart.setDate(1 - ((monthStart.getDay() + 6) % 7))
  const monthDates = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(monthGridStart)
    date.setDate(date.getDate() + index)
    return plannerDateKey(date)
  })
  const rangeLabel = view === 'month'
    ? selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : view === 'day'
      ? selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : `${fmtDate(weekDates[0])} – ${fmtDate(weekDates[6])}`
  const moveRange = direction => {
    const next = new Date(`${focusDate}T12:00:00`)
    if (view === 'month') {
      next.setDate(1)
      next.setMonth(next.getMonth() + direction)
    } else {
      next.setDate(next.getDate() + direction * (view === 'week' ? 7 : 1))
    }
    setFocusDate(plannerDateKey(next))
  }
  const addAtSlot = (event, date, hour, quarter) => {
    event.stopPropagation()
    if (suppressSlotClick.current) { suppressSlotClick.current = false; return }
    onAdd({ due: date, at: plannerClock(hour * 60 + quarter * 15), time: 60, kind: 'study-block' })
  }
  const createBlockStart = (event, date, hour, quarter) => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    createPointer.current = { date, start: hour * 60 + quarter * 15, originY: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const createBlockMove = event => {
    const origin = createPointer.current
    if (!origin) return
    const deltaPixels = event.clientY - origin.originY
    if (Math.abs(deltaPixels) < 9) return
    const delta = Math.round(deltaPixels / 18) * 15
    const duration = Math.max(15, Math.min(480, Math.abs(delta)))
    const start = Math.max(0, Math.min(dayMinutes - duration, delta < 0 ? origin.start - duration : origin.start))
    setNewBlockPreview({ date: origin.date, start, duration })
  }
  const createBlockEnd = event => {
    const origin = createPointer.current
    if (!origin) return
    const deltaPixels = event.clientY - origin.originY
    createPointer.current = null
    if (Math.abs(deltaPixels) >= 9) {
      const delta = Math.round(deltaPixels / 18) * 15
      const duration = Math.max(15, Math.min(480, Math.abs(delta)))
      const start = Math.max(0, Math.min(dayMinutes - duration, delta < 0 ? origin.start - duration : origin.start))
      suppressSlotClick.current = true
      setTimeout(() => { suppressSlotClick.current = false }, 300)
      onAdd({ due: origin.date, at: plannerClock(start), time: duration, kind: 'study-block' })
    }
    setNewBlockPreview(null)
  }
  const scheduleAssessmentPrep = assessment => {
    const prepDay = new Date(`${assessment.date > today ? assessment.date : today}T12:00:00`)
    if (assessment.date > today) prepDay.setDate(prepDay.getDate() - 1)
    onAdd({
      title: `Prepare for ${assessment.title}`,
      subject: assessment.subject || '',
      topic: assessment.title,
      due: plannerDateKey(prepDay),
      time: 45,
      at: '4:00 PM',
      priority: 'High',
      kind: 'exam-prep'
    })
  }
  const dropTask = (event, date, hour, quarter) => {
    event.preventDefault()
    const taskId = event.dataTransfer.getData('text/plain')
    const task = tasks.find(item => item.id === taskId)
    if (!task) return
    onReschedule(task.id, { due: date, at: plannerClock(hour * 60 + quarter * 15) })
  }
  const dragTask = (event, task) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', task.id)
  }
  const openDate = date => {
    setFocusDate(date)
    setView('day')
  }
  const getDayTasks = date => tasks.filter(task => task.due === date)
  const getDayAssessments = date => assessments.filter(item => item.date === date)
  const nowMinutes = clockNow.getHours() * 60 + clockNow.getMinutes()
  const nowVisible = nowMinutes >= 0 && nowMinutes < dayMinutes
  const getScheduledTasks = date => getDayTasks(date).filter(task => {
    const start = plannerMinutes(task.at)
    return start !== null && start >= 0 && start < dayMinutes
  })
  const getPositionedTasks = date => {
    const events = getScheduledTasks(date).map(task => {
      const start = plannerMinutes(task.at)
      const duration = Math.max(15, Number(task.time) || 30)
      return { task, start, end: start + duration }
    }).sort((a, b) => a.start - b.start || a.end - b.end)
    const clusters = []
    let cluster = []
    let clusterEnd = -1
    events.forEach(event => {
      if (cluster.length && event.start >= clusterEnd) {
        clusters.push(cluster)
        cluster = []
        clusterEnd = -1
      }
      cluster.push(event)
      clusterEnd = Math.max(clusterEnd, event.end)
    })
    if (cluster.length) clusters.push(cluster)
    return clusters.flatMap(items => {
      const columns = []
      items.forEach(event => {
        let column = columns.findIndex(end => end <= event.start)
        if (column < 0) column = columns.length
        columns[column] = event.end
        event.column = column
      })
      const count = Math.max(1, columns.length)
      return items.map(event => ({ ...event, overlap: count > 1, style: { left: `calc(${event.column * 100 / count}% + 4px)`, width: `calc(${100 / count}% - 8px)` } }))
    })
  }
  const resizeStart = (event, task) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    setResizing({ id: task.id, startY: event.clientY, original: Math.max(15, Number(task.time) || 30), current: Math.max(15, Number(task.time) || 30) })
  }
  const resizeMove = event => {
    if (!resizing) return
    const task = tasks.find(item => item.id === resizing.id)
    const start = plannerMinutes(task?.at) ?? 0
    const max = Math.max(15, Math.min(600, dayMinutes - start))
    const current = Math.max(15, Math.min(max, Math.round((resizing.original + (event.clientY - resizing.startY) / 1.2) / 15) * 15))
    setResizing(value => value ? { ...value, current } : value)
  }
  const resizeEnd = event => {
    event.stopPropagation()
    if (!resizing) return
    if (resizing.current !== resizing.original) onReschedule(resizing.id, { time: resizing.current })
    setResizing(null)
  }
  const unscheduledTasks = tasks.filter(task => task.status !== 'Completed' && (() => {
    const start = plannerMinutes(task.at)
    return start === null || start < 0 || start >= dayMinutes
  })())

  return <div className="content planner-page">
    <PageHeading eyebrow="PLAN WITH PURPOSE" title="Planner" subtitle="Shape your week, one focused block at a time." />
    <section className="panel calendar-panel">
      <div className="calendar-toolbar">
        <div className="calendar-view-switch" role="group" aria-label="Calendar view">
          {['day', 'week', 'month'].map(option => <button key={option} type="button" className={view === option ? 'active' : ''} aria-pressed={view === option} onClick={() => setView(option)}>{option[0].toUpperCase() + option.slice(1)}</button>)}
        </div>
        <div className="calendar-date-controls">
          <button type="button" className="icon-button" aria-label="Previous period" onClick={() => moveRange(-1)}><ChevronLeft size={18} /></button>
          <button type="button" className="secondary-button calendar-today" onClick={() => setFocusDate(today)}>Today</button>
          <button type="button" className="icon-button" aria-label="Next period" onClick={() => moveRange(1)}><ChevronRight size={18} /></button>
          <h2>{rangeLabel}</h2>
        </div>
        <div className="calendar-actions">
          <button type="button" className="primary-button" aria-label="Add study block" title="Add study block" onClick={() => onAdd({ due: focusDate, at: '3:30 PM', time: 60, kind: 'study-block' })}><CalendarDays size={15} /> <span>Study block</span></button>
          <button type="button" className="secondary-button" aria-label="Add task" title="Add task" onClick={() => onAdd({ due: focusDate, at: '3:30 PM', time: 60, kind: 'task' })}><Plus size={15} /> <span>Add task</span></button>
          <button type="button" className="primary-button" aria-label="Add assessment" onClick={onAssessment} disabled={!subjects.length} title={!subjects.length ? 'Add a subject before creating an assessment' : 'Add assessment'}><Plus size={15} /> <span>Assessment</span></button>
        </div>
      </div>

      {view !== 'month' && <div className="calendar-create-hint"><span>Click a time to add a study block</span><i /> <span>Drag vertically to choose its length</span></div>}

      {view === 'month' ? <div className="calendar-month">
        <div className="calendar-month-head">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day}>{day}</span>)}</div>
        <div className="calendar-month-grid">{monthDates.map(date => {
          const dateValue = new Date(`${date}T12:00:00`)
          const dayTasks = getDayTasks(date)
          const dayAssessments = getDayAssessments(date)
          return <div className={`calendar-month-cell ${dateValue.getMonth() !== selectedDate.getMonth() ? 'outside-month' : ''} ${date === today ? 'is-today' : ''}`} key={date}>
            <button type="button" className="calendar-month-date" onClick={() => openDate(date)}>{dateValue.getDate()}</button>
            <div className="calendar-month-events">
              {dayAssessments.slice(0, 1).map(item => <button type="button" className="month-event assessment" key={item.id} onClick={() => scheduleAssessmentPrep(item)} title={`Schedule ${item.title} prep`}><span>{item.title}</span></button>)}
              {dayTasks.slice(0, 2).map(task => <button type="button" className={`month-event ${task.kind === 'exam-prep' ? 'exam-prep' : ''}`} key={task.id} onClick={() => onEdit(task)} title={task.title}><span>{task.title}</span></button>)}
              {dayTasks.length + dayAssessments.length > 3 && <small>+{dayTasks.length + dayAssessments.length - 3} more</small>}
            </div>
          </div>
        })}</div>
      </div> : <div className={`calendar-scroll ${view === 'day' ? 'single-day' : ''}`}>
        <div className="calendar-canvas">
          <div className="calendar-grid-header" style={{ '--calendar-day-count': dates.length }}>
            <div className="calendar-axis-spacer" />
            {dates.map(date => {
              const dayDate = new Date(`${date}T12:00:00`)
              return <div className={`calendar-day-header ${date === today ? 'is-today' : ''}`} key={date}>
                <button type="button" className="calendar-day-title" onClick={() => openDate(date)}><span>{dayDate.toLocaleDateString(undefined, { weekday: 'short' })}</span><strong>{dayDate.getDate()}</strong></button>
                <div className="calendar-day-assessments">{getDayAssessments(date).map(item => <button type="button" className="calendar-assessment-chip" key={item.id} title={`Schedule ${item.title} prep`} onClick={() => scheduleAssessmentPrep(item)}>{item.title}</button>)}</div>
              </div>
            })}
          </div>
          <div className="calendar-grid-body">
            <div className="calendar-time-axis">{hours.map((hour, index) => <div className={`calendar-hour-label ${index === 0 ? 'calendar-first-label' : ''}`} key={hour}>{plannerClock(hour * 60)}</div>)}<div className="calendar-hour-label calendar-end-label">12:00 AM</div></div>
            <div className="calendar-day-lanes" style={{ '--calendar-day-count': dates.length }}>
              {dates.map(date => <div className="calendar-day-lane" key={date}>
                {hours.flatMap(hour => [0, 1, 2, 3].map(quarter => <button type="button" className={`calendar-hour-slot ${quarter === 0 ? 'hour-start' : ''}`} key={`${hour}-${quarter}`} aria-label={`Add a study block ${plannerClock(hour * 60 + quarter * 15)} on ${fmtDate(date)}; drag to choose duration`} onPointerDown={event => createBlockStart(event, date, hour, quarter)} onPointerMove={createBlockMove} onPointerUp={createBlockEnd} onPointerCancel={() => { createPointer.current = null; setNewBlockPreview(null) }} onClick={event => addAtSlot(event, date, hour, quarter)} onDragOver={event => event.preventDefault()} onDrop={event => dropTask(event, date, hour, quarter)} />))}
                {newBlockPreview?.date === date && <div className="calendar-create-preview" style={{ top: `${newBlockPreview.start * 1.2 + 2}px`, height: `${Math.max(20, newBlockPreview.duration * 1.2 - 4)}px` }}><strong>New study block</strong><span>{plannerClock(newBlockPreview.start)} · {newBlockPreview.duration} min</span></div>}
                {date === today && nowVisible && <div className="calendar-now-line" style={{ top: `${nowMinutes * 1.2}px` }}><i /><span>{plannerClock(nowMinutes)}</span></div>}
                {getPositionedTasks(date).map(({ task, start, overlap, style: laneStyle }) => {
                  const duration = resizing?.id === task.id ? resizing.current : Math.max(15, Number(task.time) || 30)
                  const height = Math.max(34, Math.min(duration, 600) * 1.2 - 4)
                  const kind = task.kind === 'exam-prep' ? 'exam-prep' : task.kind === 'study-block' ? 'study-block' : 'task-block'
                  return <article className={`calendar-event ${kind} ${task.status === 'Completed' ? 'completed' : ''} ${overlap ? 'overlap' : ''}`} key={task.id} draggable onDragStart={event => { if (event.target.closest('.calendar-event-resize')) { event.preventDefault(); return } dragTask(event, task) }} title={overlap ? 'This event overlaps another planned block' : task.title} style={{ ...laneStyle, top: `${start * 1.2 + 2}px`, height: `${height}px` }}>
                    <button type="button" className="calendar-event-open" onClick={() => onEdit(task)}><strong>{task.title}</strong><span>{plannerClock(start)} - {plannerClock(start + duration)} · {duration} min</span></button>
                    <button type="button" className="calendar-event-complete" aria-label={task.status === 'Completed' ? 'Reopen task' : 'Complete task'} onClick={() => onTask(task)}>{task.status === 'Completed' ? <Check size={12} /> : <Circle size={12} />}</button>
                    <button type="button" className="calendar-event-delete" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task.id)}><X size={12} /></button>
                    {overlap && <span className="calendar-overlap-mark" aria-label="Overlapping event">!</span>}
                    <button type="button" className="calendar-event-resize" aria-label={`Resize ${task.title}`} title="Drag to change duration" onPointerDown={event => resizeStart(event, task)} onPointerMove={resizeMove} onPointerUp={resizeEnd} onPointerCancel={resizeEnd} onClick={event => event.stopPropagation()} />
                  </article>
                })}
              </div>)}
            </div>
          </div>
        </div>
      </div>}

      {view !== 'month' && unscheduledTasks.length > 0 && <section className="calendar-unscheduled"><div><h3>Unscheduled tasks</h3><p>Drag a task onto the calendar to give it a time.</p></div><div className="calendar-unscheduled-list">{unscheduledTasks.map(task => <article className="calendar-unscheduled-task" key={task.id} draggable onDragStart={event => dragTask(event, task)}><button type="button" onClick={() => onEdit(task)}><strong>{task.title}</strong><span>{fmtDate(task.due)} · {task.time || 30} min</span></button></article>)}</div></section>}
      <aside className="calendar-assessments-panel"><div><h3>Upcoming assessments</h3><p>Schedule a 45-minute prep block for the day before each assessment.</p></div>{assessments.filter(item => item.date >= today).length ? assessments.filter(item => item.date >= today).sort((a, b) => a.date.localeCompare(b.date)).map(item => <article className="calendar-assessment-row" key={item.id}><span className={`tiny-subject ${subjectTone(item.subject)}`} /><div><strong>{item.title}</strong><small>{fmtDate(item.date)} · {item.subject}</small></div><span className="assessment-prep-value">{item.prep ?? 0}%</span><button type="button" className="text-button" onClick={() => scheduleAssessmentPrep(item)}><Plus size={14} /> Schedule prep</button></article>) : <Empty title="No upcoming assessments" detail={subjects.length ? 'Add an assessment to plan exam preparation.' : 'Add a subject before creating an assessment.'} />}</aside>
    </section>
  </div>
}
function Subjects({ subjects, onSelect, onAdd }) { return <div className="content"><PageHeading eyebrow="YOUR COURSES" title="Subjects" subtitle="See how each course is going and where to focus next." action={<button className="secondary-button" onClick={onAdd}><Plus size={16} /> Add subject</button>} /><div className="subject-detail-grid">{subjects.map(subject => <button className="subject-overview panel" key={subject.name} onClick={() => onSelect(subject)}><div className="subject-card-top"><span className={`subject-icon ${subject.color}`}><BookOpen size={17} /></span><span className="subject-arrow"><ArrowRight size={15} /></span></div><div className="overview-title"><h2>{subject.name}</h2><span className={`grade-pill ${subject.grade >= subject.target ? 'good' : ''}`}>{subject.grade}%</span></div><p className="muted">Current grade <span className="middle-dot">·</span> Target {subject.target}%</p><Meter value={subject.progress} tone={subject.color} /><div className="overview-stats"><span><small>Course progress</small><b>{subject.progress}%</b></span><span><small>Study time</small><b>{subject.hours}</b></span><span><small>Assignments</small><b>{subject.assignments}</b></span></div><div className="topic-preview">{subject.topics.slice(0, 2).map(topic => <span key={topic.name}>{topic.name}<b>{topic.mastery}%</b></span>)}</div></button>)}</div></div> }
function SubjectDetail({ subject, onBack, onStart, onEdit, onDelete }) { const weakest = subject.topics.slice().sort((a, b) => a.mastery - b.mastery)[0]; return <div className="content"><button className="back-link" onClick={onBack}>← All subjects</button><PageHeading eyebrow="SUBJECT OVERVIEW" title={subject.name} subtitle="A snapshot of your progress and next learning opportunities." action={<div className="heading-actions"><button className="danger-quiet" onClick={() => onDelete(subject)}><Trash2 size={14} /> Delete</button><button className="secondary-button" onClick={() => onEdit(subject)}>Edit grades</button><button className="primary-button" onClick={() => onStart({ title: weakest?.name || subject.name, topic: weakest?.name || '', subject: subject.name, time: 30 })}><Play size={15} /> Study this subject</button></div>} /><div className="subject-stats-banner"><div><span>Current grade</span><strong>{subject.grade}%</strong><small>Target {subject.target}%</small></div><div><span>Course progress</span><strong>{subject.progress}%</strong><Meter value={subject.progress} tone={subject.color} /></div><div><span>Study time this month</span><strong>{subject.hours}</strong><small>Across focused sessions</small></div><div><span>Assignments</span><strong>{subject.assignments}</strong><small>completed</small></div></div><div className="dashboard-grid subject-detail-lower"><section className="panel"><SectionHead title="Topic mastery" /><div className="mastery-list">{subject.topics.map(topic => <div className="mastery-row" key={topic.name}><div><strong>{topic.name}</strong><span className={topic.mastery < 70 ? 'warning-text' : ''}>{topic.mastery}%</span></div><Meter value={topic.mastery} tone={topic.mastery < 70 ? 'orange' : subject.color} /><small>{topic.mastery < 70 ? 'Needs practice' : 'On track'}</small></div>)}</div></section><section className="panel"><SectionHead title="Course snapshot" /><div className="snapshot-line"><span>Recent test average</span><strong>{subject.test}%</strong></div><div className="snapshot-line"><span>Study time this month</span><strong>{subject.hours}</strong></div><div className="snapshot-line"><span>Grade target</span><strong>{subject.target}%</strong></div><div className="soft-callout"><Lightbulb size={16} /><span>{subject.grade < subject.target ? `You are ${subject.target - subject.grade} points from your target. Focus on the topics with the lowest mastery first.` : 'You are at your target. Keep up your steady study habits.'}</span></div></section></div></div> }
function Practice({ subjects, onComplete }) { const [subjectName, setSubjectName] = useState(subjects[0].name); const subject = subjects.find(item => item.name === subjectName); const [topicName, setTopicName] = useState(subject.topics[0].name); const [answer, setAnswer] = useState(''); const [checked, setChecked] = useState(false); const question = subjectName === 'Mathematics' ? { prompt: 'Which expression is a factor of x² + 5x + 6?', options: ['x + 1', 'x + 2', 'x + 4', 'x + 6'], correct: 'x + 2', explain: 'x² + 5x + 6 factors to (x + 2)(x + 3).' } : subjectName === 'Physics' ? { prompt: 'A 2 kg object accelerates at 3 m/s². What net force acts on it?', options: ['1.5 N', '5 N', '6 N', '9 N'], correct: '6 N', explain: 'Newton’s second law gives F = ma, so 2 × 3 = 6 N.' } : { prompt: 'Which revision best improves a claim in an academic paragraph?', options: ['Add a specific reason and evidence', 'Make it longer', 'Repeat the prompt', 'Remove the example'], correct: 'Add a specific reason and evidence', explain: 'A clear claim paired with evidence makes the reasoning stronger.' }; return <div className="content narrow"><PageHeading eyebrow="ACTIVE LEARNING" title="Practice" subtitle="Retrieve first. Review second." /><div className="practice-start"><div><span className="eyebrow">BUILD A QUICK SET</span><h2>Practice a topic</h2><p>Short retrieval sessions help you spot what is sticking.</p></div><div className="practice-selects"><select value={subjectName} onChange={e => { setSubjectName(e.target.value); setTopicName(subjects.find(s => s.name === e.target.value).topics[0].name); setAnswer(''); setChecked(false) }}>{subjects.map(item => <option key={item.name}>{item.name}</option>)}</select><select value={topicName} onChange={e => { setTopicName(e.target.value); setAnswer(''); setChecked(false) }}>{subject.topics.map(topic => <option key={topic.name}>{topic.name}</option>)}</select></div></div><div className="question-panel panel"><div className="question-meta"><span>{subjectName.toUpperCase()} / {topicName.toUpperCase()}</span><span>QUICK CHECK · 1 QUESTION</span></div><h2>{question.prompt}</h2>{question.options.map(option => <button className={`answer ${answer === option ? 'selected' : ''} ${checked && option === question.correct ? 'correct-answer' : ''}`} onClick={() => !checked && setAnswer(option)} key={option}>{answer === option ? <CheckCircle2 size={18} /> : <Circle size={18} />}{option}</button>)}<button className="primary-button full" disabled={!answer || checked} onClick={() => { setChecked(true); onComplete(subjectName, topicName, answer === question.correct ? 100 : 40) }}>Check answer</button>{checked && <div className={`feedback ${answer === question.correct ? 'correct' : ''}`}><strong>{answer === question.correct ? 'Correct — nice recall.' : 'Not quite. Review the idea and try again.'}</strong><span>{question.explain}</span></div>}</div><div className="practice-note"><Target size={17} /><span>Your result updates topic mastery in <strong>Subjects</strong> and helps shape your next recommendation.</span></div></div> }
function FocusPage({ task, tasks, onStart, onTask, onFinish }) {
  const [duration, setDuration] = useState(Math.min(180, Math.max(5, Number(task.time) || 25)))
  const [remaining, setRemaining] = useState(null)
  const [paused, setPaused] = useState(false)
  const active = remaining !== null
  const toDo = tasks.filter(item => item.status !== 'Completed').slice().sort((a, b) => (a.due || '').localeCompare(b.due || '') || (plannerMinutes(a.at) ?? 1440) - (plannerMinutes(b.at) ?? 1440))

  useEffect(() => {
    if (!active || remaining <= 0 || paused) return undefined
    const timer = setTimeout(() => setRemaining(value => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [remaining, paused, active])

  const reset = () => { setRemaining(null); setPaused(false) }
  const finish = minutes => { onFinish(minutes); reset() }
  const begin = () => { setPaused(false); setRemaining(duration * 60) }
  const selectTask = item => { if (active) return; onStart(item); setDuration(Math.min(180, Math.max(5, Number(item.time) || 25))) }
  const selectedTask = item => item.id ? item.id === task.id : item.title === task.title && item.subject === task.subject

  return <div className="content focus-page">
    <PageHeading eyebrow="PROTECT YOUR ATTENTION" title="Focus" subtitle="Choose a task, set a session length, and give it your full attention." />
    <div className="focus-layout">
      <section className="focus-session panel">
        <span className="focus-session-tag"><Focus size={15} /> FOCUS SESSION</span>
        <h2>{task.title || 'Choose what to work on'}</h2>
        <p>{task.subject ? `${task.subject} · ${task.topic || task.title}` : 'Pick a task from your to-do list, or start a free study session.'}</p>
        <div className="focus-clock"><span className={remaining === 0 ? 'timer-done' : ''}>{active ? `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}` : `${String(duration).padStart(2, '0')}:00`}</span></div>
        {!active && <div className="focus-duration-picker">
          <div className="duration-pills">{[15, 25, 45, 60, 90].map(value => <button type="button" className={duration === value ? 'selected' : ''} onClick={() => setDuration(value)} key={value}>{value} min</button>)}</div>
          <label className="focus-custom-duration">Custom minutes<input type="number" min="5" max="180" value={duration} onChange={event => setDuration(Math.min(180, Math.max(5, Number(event.target.value) || 5)))} /><span>min</span></label>
        </div>}
        <div className="focus-controls">{!active
          ? <button type="button" className="primary-button" onClick={begin}><Play size={15} fill="currentColor" /> Begin session</button>
          : remaining === 0
            ? <button type="button" className="primary-button" onClick={() => finish(duration)}><Check size={16} /> Save session</button>
            : <><button type="button" className="secondary-button" onClick={() => setPaused(value => !value)}>{paused ? <Play size={15} /> : 'Pause'}</button><button type="button" className="primary-button" onClick={() => finish(Math.max(1, Math.round((duration * 60 - remaining) / 60)))}><Check size={15} /> Finish session</button><button type="button" className="icon-button" onClick={reset} aria-label="Reset timer"><TimerReset size={17} /></button></>}
        </div>
        {active && <small className="focus-state">{remaining === 0 ? 'Session complete. Save it to your progress.' : paused ? 'Paused — take a moment.' : 'Stay with one thing. You’ve got this.'}</small>}
      </section>
      <aside className="focus-side">
        <section className="panel focus-todo-panel">
          <SectionHead title="Your to-do list" action={<span className="muted">{toDo.length} open</span>} />
          <div className="focus-task-list">{toDo.length ? toDo.map(item => <div className={`focus-task-row ${selectedTask(item) ? 'chosen' : ''}`} key={item.id}>
            <button type="button" className={`focus-task ${selectedTask(item) ? 'chosen' : ''}`} disabled={active} onClick={() => selectTask(item)}>
              <span className={`tiny-subject ${subjectTone(item.subject)}`} />
              <span><strong>{item.title}</strong><small>{[item.subject, item.due ? fmtDate(item.due) : 'No date', `${item.time || 25} min`].filter(Boolean).join(' · ')}</small></span>
              <ChevronRight size={15} />
            </button>
            <button type="button" className="focus-task-check" aria-label={`Complete ${item.title}`} title="Mark complete" onClick={() => onTask(item)}><Circle size={16} /></button>
          </div>) : <div className="focus-todo-empty"><CheckCircle2 size={19} /><span>All caught up. Add a task in Today or Planner when you’re ready.</span></div>}</div>
        </section>
        <div className="focus-reminder"><Lightbulb size={17} /><div><strong>Make it easier to start</strong><p>Put your phone away, open what you need, and take one slow breath before you begin.</p></div></div>
      </aside>
    </div>
  </div>
}
function Progress({ data, tasks }) {
  const now = new Date(`${today}T12:00:00`)
  const weekStart = new Date(now)
  weekStart.setDate(weekStart.getDate() - 6)
  const weekStartKey = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`
  const sessions = (data.sessions || []).filter(session => session.date >= weekStartKey)
  const minutes = sessions.reduce((sum, session) => sum + session.minutes, 0)
  const completed = tasks.filter(task => task.status === 'Completed').length
  const topics = data.subjects.flatMap(subject => subject.topics || [])
  const averageMastery = topics.length ? Math.round(topics.reduce((sum, topic) => sum + topic.mastery, 0) / topics.length) : 0
  const studyDays = new Set(sessions.map(session => session.date)).size
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setDate(date.getDate() - 6 + index)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }), minutes: sessions.filter(session => session.date === key).reduce((sum, session) => sum + session.minutes, 0) }
  })
  const maxMinutes = Math.max(...days.map(day => day.minutes), 1)

  return <div className="content"><PageHeading eyebrow="YOUR MOMENTUM" title="Progress" subtitle="Notice the work you are putting in." /><div className="stat-grid progress-stats"><Stat icon={Clock3} value={`${Math.floor(minutes / 60)}h ${minutes % 60}m`} label="Focused study this week" /><Stat icon={CheckCircle2} value={completed} label="Tasks completed" /><Stat icon={Trophy} value={`${studyDays} days`} label="Study days this week" /><Stat icon={Brain} value={`${averageMastery}%`} label="Average topic mastery" /></div><div className="progress-layout"><section className="panel chart-panel"><SectionHead title="Study time this week" action={<span className="muted">Minutes focused</span>} /><div className="chart">{days.map((day, index) => <div className="bar-column" key={day.key}><strong>{day.minutes ? `${day.minutes}m` : ''}</strong><div className="chart-bar-wrap"><div className={`chart-bar ${index === 6 && day.minutes ? 'today-bar' : ''}`} style={{ height: `${day.minutes ? Math.max(day.minutes / maxMinutes * 100, 4) : 0}%` }} /></div><small>{day.label}</small></div>)}</div></section><section className="panel"><SectionHead title="Subject progress" />{data.subjects.length ? <div className="subject-progress">{data.subjects.map(subject => <div key={subject.name}><div><strong>{subject.name}</strong><span>{subject.grade}% grade</span></div><Meter value={subject.progress} tone={subject.color} /></div>)}</div> : <Empty title="No subjects yet" detail="Add a subject to compare grades and mastery." />}</section></div><section className="panel achievement-card"><span className="achievement-icon"><Award size={22} /></span><div><strong>{minutes ? 'Steady effort is building a habit.' : 'Your progress starts here.'}</strong><p>{minutes ? `You logged ${minutes} minutes of focused study this week.` : 'Complete a focus session to start tracking your study time.'}</p></div><span className="streak-badge"><Trophy size={14} /> {studyDays} days</span></section></div>
}
function Insights({ data, recommended, onFocus }) { const topics = data.subjects.flatMap(subject => subject.topics.map(topic => ({ ...topic, subject: subject.name }))).sort((a, b) => a.mastery - b.mastery); const gapSubjects = data.subjects.slice().sort((a, b) => (b.target - b.grade) - (a.target - a.grade)); return <div className="content"><PageHeading eyebrow="PATTERNS THAT HELP" title="Insights" subtitle="A few useful signals from your academic activity." /><div className="insight-grid"><section className="panel insight-lead"><span className="insight-icon"><AlertCircle size={19} /></span><p className="eyebrow">LOWEST MASTERY</p><h2>{topics[0]?.name}</h2><p>{topics[0]?.subject} · {topics[0]?.mastery}% mastery</p><Meter value={topics[0]?.mastery || 0} tone="orange" /><button className="text-button" onClick={() => onFocus({ title: topics[0]?.name, topic: topics[0]?.name, subject: topics[0]?.subject, time: 30 })}>Practice this topic <ArrowRight size={14} /></button></section><section className="panel"><SectionHead title="Grade targets" /><div className="gap-list">{gapSubjects.map(subject => <div key={subject.name}><span className={`tiny-subject ${subjectTone(subject.name)}`} /><span>{subject.name}</span><strong>{subject.grade}%</strong><small>Target {subject.target}%</small><Meter value={subject.grade / subject.target * 100} tone={subjectTone(subject.name)} /></div>)}</div></section></div><section className="panel insight-topic-panel"><SectionHead title="Topic mastery map" action={<span className="muted">Sorted by attention needed</span>} /><div className="topic-map">{topics.map(topic => <div className="topic-map-row" key={`${topic.subject}-${topic.name}`}><span className={`tiny-subject ${subjectTone(topic.subject)}`} /><span>{topic.name}</span><small>{topic.subject}</small><Meter value={topic.mastery} tone={topic.mastery < 70 ? 'orange' : subjectTone(topic.subject)} /><strong>{topic.mastery}%</strong></div>)}</div></section><div className="coach-insight"><Sparkles size={19} /><div><strong>Your next study suggestion</strong><span>{recommended.subject} · {recommended.topic} for {recommended.minutes} minutes</span></div><button className="primary-button" onClick={() => onFocus({ title: recommended.topic, topic: recommended.topic, subject: recommended.subject, time: recommended.minutes })}>Start focus</button></div></div> }
function Goals({ data, onUpdate }) {
  const [showGoalDialog, setShowGoalDialog] = useState(false)
  const addGoal = goal => { onUpdate([...data.goals, { ...goal, id: `g${Date.now()}` }]); setShowGoalDialog(false) }
  const updateGoal = (goalId, changes) => onUpdate(data.goals.map(goal => goal.id === goalId ? { ...goal, ...changes } : goal))

  return <div className="content">
    <PageHeading eyebrow="AIM FOR SOMETHING MEANINGFUL" title="Goals" subtitle="Keep your longer-term intentions close to your weekly choices." action={<button type="button" className="primary-button" onClick={() => setShowGoalDialog(true)}><Plus size={16} /> Add goal</button>} />
    <div className="goal-grid">
      {data.goals.map(goal => <GoalCard goal={goal} key={goal.id} onChange={next => updateGoal(goal.id, { current: next })} />)}
      <section className="goal-prompt"><span><Target size={21} /></span><h2>{data.goals.length ? 'Keep building momentum.' : 'Make progress feel concrete.'}</h2><p>{data.goals.length ? 'Small, steady steps make long-term goals easier to reach.' : 'Choose a study habit or milestone you want to work toward.'}</p><button type="button" className="text-button" onClick={() => setShowGoalDialog(true)}>Set a new goal <ArrowRight size={14} /></button></section>
    </div>
    {showGoalDialog && <GoalDialog onClose={() => setShowGoalDialog(false)} onSave={addGoal} />}
  </div>
}
function GoalDialog({ onClose, onSave }) {
  const [form, setForm] = useState({ title: '', target: 5, unit: 'h' })
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }))
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="form-modal" onSubmit={event => { event.preventDefault(); onSave({ ...form, title: form.title.trim(), current: 0, target: Number(form.target) }) }}>
      <div className="modal-heading"><div><span className="eyebrow">A SMALL STEP FORWARD</span><h2>Create a goal</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
      <label className="field-label">Goal<input autoFocus required maxLength="80" value={form.title} onChange={event => change('title', event.target.value)} placeholder="e.g. Study Biology each week" /></label>
      <div className="form-two"><label className="field-label">Target amount<input type="number" required min="1" max="1000" value={form.target} onChange={event => change('target', event.target.value)} /></label><label className="field-label">Measure<select value={form.unit} onChange={event => change('unit', event.target.value)}><option value="h">Study hours</option><option value="sessions">Sessions</option><option value="topics">Topics</option></select></label></div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Create goal</button></div>
    </form>
  </div>
}
function GoalCard({ goal, onChange }) {
  const target = Math.max(1, Number(goal.target) || 1)
  const current = Math.max(0, Number(goal.current) || 0)
  const step = goal.unit === 'h' ? 0.5 : 1
  const value = Math.min(100, Math.round(current / target * 100))
  return <section className="panel goal-card">
    <div className="goal-top"><span className="goal-icon"><Target size={18} /></span><span className="muted">IN PROGRESS</span></div>
    <h2>{goal.title}</h2>
    <div className="goal-number"><strong>{current}{goal.unit === 'h' ? 'h' : ''}</strong><span>of {target}{goal.unit === 'h' ? 'h' : ` ${goal.unit}`}</span><b>{value}%</b></div>
    <Meter value={value} tone="teal" />
    <div className="goal-controls"><button type="button" className="secondary-button" aria-label="Decrease goal progress" onClick={() => onChange(Math.max(0, Math.round((current - step) * 10) / 10))}>−</button><span>Update progress</span><button type="button" className="secondary-button" aria-label="Increase goal progress" onClick={() => onChange(Math.min(target, Math.round((current + step) * 10) / 10))}>+</button></div>
  </section>
}
function Coach({ data, recommended, onFocus, onNav }) { const weakest = data.subjects.flatMap(s => s.topics.map(t => ({ ...t, subject: s.name }))).sort((a, b) => a.mastery - b.mastery)[0]; const upcoming = data.assessments.slice().sort((a, b) => a.date.localeCompare(b.date))[0]; return <div className="content coach-page"><PageHeading eyebrow="PERSONALIZED GUIDANCE" title="Study Coach" subtitle="Thoughtful prompts to help you choose the next useful step." /><section className="coach-welcome"><div className="coach-welcome-icon"><Sparkles size={22} /></div><div><span className="eyebrow">YOUR ACADEMIC SNAPSHOT</span><h2>Let's make your next study block count.</h2><p>Based on your topic mastery, goals, and upcoming work, here are a few places to start.</p></div></section><div className="coach-recommendations"><article className="panel recommendation-card"><span className="recommendation-icon"><Target size={19} /></span><span className="eyebrow">RECOMMENDED NEXT</span><h2>{recommended.subject}</h2><h3>{recommended.topic}</h3><p>{recommended.reason}</p><button className="primary-button" onClick={() => onFocus({ title: recommended.topic, topic: recommended.topic, subject: recommended.subject, time: recommended.minutes })}><Play size={15} fill="currentColor" /> Start {recommended.minutes} min session</button></article><article className="panel recommendation-card"><span className="recommendation-icon orange"><AlertCircle size={19} /></span><span className="eyebrow">BUILD CONFIDENCE</span><h2>{weakest?.name || 'Topic review'}</h2><p>{weakest?.subject} is currently your lowest mastery topic at {weakest?.mastery}%. Try explaining the main idea from memory, then check your notes.</p><button className="secondary-button" onClick={() => onNav('practice')}>Start practice <ArrowRight size={14} /></button></article><article className="panel recommendation-card"><span className="recommendation-icon green"><CalendarDays size={19} /></span><span className="eyebrow">PLAN AHEAD</span><h2>{upcoming?.title || 'Set an assessment'}</h2><p>{upcoming ? `${upcoming.subject} · ${fmtDate(upcoming.date)} · Preparation ${upcoming.prep}%. A short review today can make later revision easier.` : 'Add an upcoming assessment to get tailored preparation suggestions.'}</p><button className="secondary-button" onClick={() => onNav('planner')}>Open planner <ArrowRight size={14} /></button></article></div><p className="coach-footnote"><Lightbulb size={15} /> Suggestions use the academic data saved in this workspace. Update grades and mastery as you go to keep them relevant.</p></div> }
function SettingsPage({ user, profile, dark, onToggleDark, onLogout, onResetDashboard, onSave }) {
  const [form, setForm] = useState(profile)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const reset = async () => {
    setResetting(true)
    const resetComplete = await onResetDashboard()
    if (resetComplete) setForm({ ...initialData.profile })
    setResetting(false)
    if (resetComplete) setConfirmReset(false)
  }
  return <div className="content settings-page">
    <PageHeading eyebrow="YOUR ACCOUNT" title="Settings" subtitle="Manage your profile and study space preferences." />
    <form className="settings-layout" onSubmit={event => { event.preventDefault(); onSave(form) }}>
      <section className="settings-section">
        <div className="settings-section-heading"><span className="settings-avatar">{(user.displayName || user.email || 'S')[0].toUpperCase()}</span><div><p className="eyebrow">ACCOUNT</p><h2>{user.displayName || 'Student'}</h2><p>{user.email}</p></div></div>
        <div className="settings-fields">
          <label className="field-label">Grade<select value={form.grade} onChange={event => change('grade', event.target.value)}>{['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'University'].map(grade => <option key={grade}>{grade}</option>)}</select></label>
          <div className="form-two"><label className="field-label">Graduation year<input value={form.graduation} onChange={event => change('graduation', event.target.value)} /></label><label className="field-label">Academic target<input value={form.target} onChange={event => change('target', event.target.value)} placeholder="e.g. 85% average" /></label></div>
          <label className="field-label">School<input value={form.school} onChange={event => change('school', event.target.value)} placeholder="School name" /></label>
          <div className="settings-actions"><button className="primary-button">Save changes</button></div>
        </div>
      </section>
      <section className="settings-section preferences-section"><p className="eyebrow">PREFERENCES</p><h2>Study space</h2><div className="setting-row"><div><strong>Appearance</strong><span>Choose the theme for your workspace.</span></div><button type="button" className={`switch-control ${dark ? 'enabled' : ''}`} role="switch" aria-checked={dark} aria-label="Dark appearance" onClick={onToggleDark}><span /></button></div></section>
      <section className="settings-section security-section"><p className="eyebrow">SESSION</p><h2>Sign out</h2><p>Sign out of this device. Your saved study data will remain in your account.</p><button type="button" className="signout-button" onClick={onLogout}>Log out</button></section>
    </form>
    <section className="settings-section reset-section"><p className="eyebrow">START FRESH</p><h2>Reset dashboard</h2><p>Clear your subjects, tasks, assessments, goals, and study history from this workspace. Your account and sign-in details stay unchanged.</p><button type="button" className="reset-button" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reset dashboard</button></section>
    {confirmReset && <div className="modal-backdrop" role="presentation"><section className="form-modal reset-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-dialog-title"><div className="modal-heading"><div><p className="eyebrow">START FRESH</p><h2 id="reset-dialog-title">Clear your study workspace?</h2></div><button type="button" className="icon-button" aria-label="Close reset dialog" disabled={resetting} onClick={() => setConfirmReset(false)}><X size={18} /></button></div><p className="reset-dialog-copy">This clears your subjects, tasks, assessments, goals, and study history from this workspace. Your account, email, and username will remain.</p><div className="modal-actions"><button type="button" className="secondary-button" disabled={resetting} onClick={() => setConfirmReset(false)}>Cancel</button><button type="button" className="reset-button" disabled={resetting} onClick={reset}>{resetting ? 'Clearing...' : 'Clear workspace'}</button></div></section></div>}
  </div>
}

function EmptyDashboard({ name, onAdd, onSubjects }) {
  return <div className="content dashboard-content">
    <PageHeading eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()} title={`Welcome, ${name}.`} subtitle="Your study space is ready when you are." action={<button className="secondary-button" onClick={onAdd}><Plus size={16} /> Add task</button>} />
    <section className="panel empty-state dashboard-empty">
      <BookOpen size={22} />
      <strong>Your dashboard is empty</strong>
      <span>Add your first task or subject to start building your study plan.</span>
      <button className="text-button" onClick={onSubjects}>Add a subject <ArrowRight size={14} /></button>
    </section>
  </div>
}
function EmptyDataPage({ eyebrow, title, detail, actionLabel, onAction }) {
  return <div className="content">
    <PageHeading eyebrow={eyebrow} title={title} subtitle={detail} />
    <section className="panel empty-state"><BookOpen size={20} /><span>{detail}</span><button className="primary-button" onClick={onAction}>{actionLabel}</button></section>
  </div>
}
function HelpPage({ onPlanner, onSubjects, onFocus }) {
  return <div className="content"><PageHeading eyebrow="STUDYBRIDGE GUIDE" title="Help" subtitle="A few quick ways to get your study space working for you." /><div className="help-grid"><section className="panel help-card"><span><CalendarDays size={18} /></span><h2>Build a weekly plan</h2><p>Open Planner to add a task or study block. Choose a time slot, or drag across the calendar to set its length.</p><button className="text-button" onClick={onPlanner}>Open planner <ArrowRight size={14} /></button></section><section className="panel help-card"><span><BookOpen size={18} /></span><h2>Add a subject</h2><p>Add your courses and topic details to make grade tracking and study suggestions more useful.</p><button className="text-button" onClick={onSubjects}>Go to subjects <ArrowRight size={14} /></button></section><section className="panel help-card"><span><Focus size={18} /></span><h2>Start a focus session</h2><p>Pick a task or topic, choose a duration, and save the session to your progress when you finish.</p><button className="text-button" onClick={onFocus}>Open Focus <ArrowRight size={14} /></button></section></div><section className="panel help-note"><Cloud size={18} /><p>Your StudyBridge account syncs your workspace when cloud storage is available. The save indicator in the top bar shows the current sync state.</p></section></div>
}
function Empty({ title, detail }) { return <div className="empty-state"><Circle size={19} /><strong>{title}</strong><span>{detail}</span></div> }
function ConfirmDialog({ title, detail, confirmLabel, onClose, onConfirm }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="form-modal reset-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal-heading"><div><p className="eyebrow">PLEASE CONFIRM</p><h2 id="confirm-dialog-title">{title}</h2></div><button type="button" className="icon-button" aria-label="Close confirmation" onClick={onClose}><X size={18} /></button></div>
      <p className="reset-dialog-copy">{detail}</p>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="button" className="reset-button" onClick={onConfirm}>{confirmLabel}</button></div>
    </section>
  </div>
}
function TaskDialog({ task, subjects, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task.title || '',
    subject: task.subject || subjects[0]?.name || '',
    topic: task.topic || '',
    due: task.due || today,
    time: task.time || 30,
    at: task.at || '3:30 PM',
    kind: task.kind || 'task',
    priority: task.priority || 'Medium',
    status: task.status || 'Not started',
    description: task.description || ''
  })
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const timeInput = plannerMinutes(form.at)
  const timeValue = timeInput === null ? '15:30' : `${String(Math.floor(timeInput / 60)).padStart(2, '0')}:${String(timeInput % 60).padStart(2, '0')}`

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="form-modal" onSubmit={event => { event.preventDefault(); onSave({ ...form, time: Number(form.time), id: task.id }) }}>
      <div className="modal-heading"><div><span className="eyebrow">STUDY PLAN</span><h2>{task.id ? 'Edit calendar block' : 'Schedule a block'}</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
      <label className="field-label">Task title<input required autoFocus value={form.title} onChange={event => change('title', event.target.value)} placeholder="e.g. Review quadratic functions" /></label>
      <div className="form-two">
        <label className="field-label">Subject<input list="planner-subject-options" value={form.subject} onChange={event => change('subject', event.target.value)} placeholder="Optional subject" /><datalist id="planner-subject-options">{subjects.map(item => <option key={item.name} value={item.name} />)}</datalist></label>
        <label className="field-label">Block type<select value={form.kind} onChange={event => change('kind', event.target.value)}><option value="task">Task</option><option value="study-block">Study block</option><option value="exam-prep">Exam prep</option></select></label>
      </div>
      <label className="field-label">Topic<input value={form.topic} onChange={event => change('topic', event.target.value)} placeholder="Optional" /></label>
      <div className="form-two">
        <label className="field-label">Date<input required type="date" value={form.due} onChange={event => change('due', event.target.value)} /></label>
        <label className="field-label">Start time<input required type="time" value={timeValue} onChange={event => { const [hour, minute] = event.target.value.split(':').map(Number); change('at', plannerClock(hour * 60 + minute)) }} /></label>
      </div>
      <div className="form-two">
        <label className="field-label">Duration in minutes<input required type="number" min="5" max="600" value={form.time} onChange={event => change('time', event.target.value)} /></label>
        <label className="field-label">Priority<select value={form.priority} onChange={event => change('priority', event.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
      </div>
      <label className="field-label">Notes<textarea value={form.description} onChange={event => change('description', event.target.value)} placeholder="Add a useful reminder..." rows="2" /></label>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">{task.id ? 'Save changes' : 'Add to calendar'}</button></div>
    </form>
  </div>
}
function AssessmentDialog({ subjects, onClose, onSave }) { const [form, setForm] = useState({ title: '', subject: subjects[0].name, date: today, type: 'Test' }); const change = (key, value) => setForm(current => ({ ...current, [key]: value })); return <div className="modal-backdrop"><form className="form-modal" onSubmit={e => { e.preventDefault(); onSave(form) }}><div className="modal-heading"><div><span className="eyebrow">LOOKING AHEAD</span><h2>Add an assessment</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div><label className="field-label">Name<input required value={form.title} onChange={e => change('title', e.target.value)} placeholder="e.g. Biology unit test" /></label><div className="form-two"><label className="field-label">Subject<select value={form.subject} onChange={e => change('subject', e.target.value)}>{subjects.map(item => <option key={item.name}>{item.name}</option>)}</select></label><label className="field-label">Type<select value={form.type} onChange={e => change('type', e.target.value)}><option>Test</option><option>Quiz</option><option>Project</option><option>Assignment</option></select></label></div><label className="field-label">Date<input type="date" required value={form.date} onChange={e => change('date', e.target.value)} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Add assessment</button></div></form></div> }
function SubjectDialog({ subject, onClose, onSave }) { const [form, setForm] = useState({ name: subject.name || '', grade: subject.grade ?? 75, target: subject.target ?? 85, progress: subject.progress ?? 0, hours: subject.hours || '0h', assignments: subject.assignments || '0 / 0', test: subject.test ?? 0, color: subject.color || subjectTone(subject.name || 'Mathematics'), topics: subject.topics || [{ name: 'Getting started', mastery: 50 }] }); const change = (key, value) => setForm(current => ({ ...current, [key]: value })); return <div className="modal-backdrop"><form className="form-modal" onSubmit={e => { e.preventDefault(); onSave({ ...form, grade: Number(form.grade), target: Number(form.target), progress: Number(form.progress), test: Number(form.test) }) }}><div className="modal-heading"><div><span className="eyebrow">COURSE DETAILS</span><h2>{subject.name ? 'Update grades' : 'Add a subject'}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div><label className="field-label">Subject name<input required disabled={Boolean(subject.name)} value={form.name} onChange={e => change('name', e.target.value)} placeholder="e.g. Biology" /></label><div className="form-two"><label className="field-label">Current grade (%)<input type="number" min="0" max="100" value={form.grade} onChange={e => change('grade', e.target.value)} /></label><label className="field-label">Target grade (%)<input type="number" min="0" max="100" value={form.target} onChange={e => change('target', e.target.value)} /></label></div><div className="form-two"><label className="field-label">Course progress (%)<input type="number" min="0" max="100" value={form.progress} onChange={e => change('progress', e.target.value)} /></label><label className="field-label">Recent test average (%)<input type="number" min="0" max="100" value={form.test} onChange={e => change('test', e.target.value)} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Save subject</button></div></form></div> }
function ProfileDialog({ name, profile, onSave, onClose }) { const [form, setForm] = useState(profile); const change = (key, value) => setForm(current => ({ ...current, [key]: value })); return <div className="modal-backdrop"><form className="form-modal" onSubmit={e => { e.preventDefault(); onSave(form) }}><div className="modal-heading"><div><span className="eyebrow">YOUR ACCOUNT</span><h2>{name}'s profile</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div><div className="profile-avatar"><GraduationCap size={22} /><span>{name}</span></div><div className="form-two"><label className="field-label">Grade<select value={form.grade} onChange={e => change('grade', e.target.value)}>{['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'University'].map(x => <option key={x}>{x}</option>)}</select></label><label className="field-label">Graduation year<input value={form.graduation} onChange={e => change('graduation', e.target.value)} /></label></div><label className="field-label">School<input value={form.school} onChange={e => change('school', e.target.value)} placeholder="School name" /></label><label className="field-label">Academic target<input value={form.target} onChange={e => change('target', e.target.value)} placeholder="e.g. 85% average" /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Save profile</button></div></form></div> }

createRoot(document.getElementById('root')).render(<AuthGate><App /></AuthGate>)
