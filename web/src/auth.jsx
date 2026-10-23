import React, { useEffect, useRef, useState } from 'react'
import { browserLocalPersistence, createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, RecaptchaVerifier, sendEmailVerification, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, firebaseConfigured, firebaseConfigError } from './firebase'
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import LandingPage from './landing'

const LOCAL_USER_KEY = 'studybridge-local-user'
const LOCAL_ACCOUNT_KEY = 'studybridge-local-accounts'
const SESSION_COOKIE_NAME = 'studybridge-session'

function readLocalAccounts() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ACCOUNT_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeLocalAccounts(accounts) {
  localStorage.setItem(LOCAL_ACCOUNT_KEY, JSON.stringify(accounts))
}

function readLocalUser() {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeSessionCookie(user) {
  if (typeof document === 'undefined') return
  const payload = user ? { uid: user.uid, email: user.email, displayName: user.displayName, username: user.username || '', phoneNumber: user.phoneNumber || '', emailVerified: !!user.emailVerified } : null
  const value = payload ? encodeURIComponent(JSON.stringify(payload)) : ''
  if (!value) {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`
    return
  }
  document.cookie = `${SESSION_COOKIE_NAME}=${value}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
}

function readSessionCookie() {
  if (typeof document === 'undefined') return null
  const cookies = document.cookie.split('; ')
  const session = cookies.find(entry => entry.startsWith(`${SESSION_COOKIE_NAME}=`))
  if (!session) return null
  try {
    return JSON.parse(decodeURIComponent(session.split('=').slice(1).join('=')))
  } catch {
    return null
  }
}

function writeLocalUser(user) {
  if (!user) {
    localStorage.removeItem(LOCAL_USER_KEY)
    writeSessionCookie(null)
    return
  }
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user))
  writeSessionCookie(user)
}

function normalizeLocalUser({ uid, email, name, displayName, username, phoneNumber }) {
  return {
    uid,
    email,
    displayName: displayName || name || 'Student',
    username: username || '',
    phoneNumber: phoneNumber || '',
    emailVerified: true,
    photoURL: null,
    reload: async () => undefined,
    providerData: []
  }
}

function message(error) {
  const messages = {
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/email-already-in-use': 'An account already exists for this email.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/operation-not-allowed': 'Email/password sign-in is disabled in Firebase. Continuing in offline mode.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/popup-blocked': 'Your browser blocked the Google sign-in window.',
    'auth/network-request-failed': 'Your connection is unstable. Please try again or use offline mode.',
    'auth/configuration-not-found': 'Firebase is not configured for this app. Continue in offline mode.',
    'auth/invalid-api-key': 'Firebase is not accepting requests right now. Please try again in a moment.',
    'auth/app-deleted': 'This app was removed from Firebase. Please contact support.',
    'auth/unauthorized-domain': 'This local address is not authorized for Google sign-in. Open the app at localhost:5173 or add 127.0.0.1 in Firebase Authentication settings.'
  }
  return messages[error?.code] || 'Something went wrong. Please try again.'
}

function isLocalFallbackError(error) {
  if (!error) return false
  const codes = ['auth/network-request-failed', 'auth/configuration-not-found', 'auth/invalid-api-key', 'auth/app-deleted', 'auth/unauthorized-domain', 'auth/popup-blocked']
  return codes.includes(error.code) || error.message === 'firestore-timeout'
}

async function createLocalAccount(email, password, name, username = '', phoneNumber = '') {
  const lowerEmail = email.trim().toLowerCase()
  const accounts = readLocalAccounts()
  const existing = accounts[lowerEmail]
  if (existing && existing.password !== password) {
    throw { code: 'auth/invalid-credential', message: 'Incorrect password.' }
  }
  if (existing && existing.password === password) {
    const user = normalizeLocalUser({ uid: existing.uid, email: lowerEmail, name: existing.name || name || 'Student', username: existing.username || username, phoneNumber: existing.phoneNumber || phoneNumber })
    writeLocalUser(user)
    return user
  }

  const user = normalizeLocalUser({ uid: `local-${Date.now()}`, email: lowerEmail, name, username, phoneNumber })
  accounts[lowerEmail] = { uid: user.uid, email: lowerEmail, name: name || user.displayName, username: username || '', phoneNumber: phoneNumber || '', password }
  writeLocalAccounts(accounts)
  writeLocalUser(user)
  return user
}

async function signInLocalAccount(email, password) {
  const lowerEmail = email.trim().toLowerCase()
  const accounts = readLocalAccounts()
  const account = accounts[lowerEmail]
  if (!account || account.password !== password) {
    throw { code: 'auth/invalid-credential', message: 'The email or password is incorrect.' }
  }
  const user = normalizeLocalUser({ uid: account.uid, email: lowerEmail, name: account.name || 'Student', username: account.username || '', phoneNumber: account.phoneNumber || '' })
  writeLocalUser(user)
  return user
}

async function checkUsernameAvailable(username, currentUid = null) {
  if (!username) throw { code: 'auth/invalid-username', message: 'Please choose a username.' }
  const trimmed = username.trim().toLowerCase()
  if (!/^[a-z0-9_]{3,20}$/.test(trimmed)) {
    throw { code: 'auth/invalid-username', message: 'Usernames can only use letters, numbers, and underscores and must be 3-20 characters.' }
  }
  if (!db) return trimmed
  const ref = doc(db, 'usernames', trimmed)
  try {
    const snapshot = await getDoc(ref)
    if (snapshot.exists() && snapshot.data()?.uid !== currentUid) {
      throw { code: 'auth/username-taken', message: 'That username is already taken. Please choose another one.' }
    }
  } catch (error) {
    if (error?.code === 'auth/username-taken') throw error
  }
  return trimmed
}

async function signInWithGoogle() {
  if (!auth || !firebaseConfigured) {
    const user = normalizeLocalUser({ uid: `local-google-${Date.now()}`, email: `google-${Date.now()}@local.app`, name: 'Google User' })
    writeLocalUser(user)
    return user
  }

  try {
    const result = await signInWithPopup(auth, new GoogleAuthProvider())
    if (db) {
      await setDoc(doc(db, 'users', result.user.uid), { uid: result.user.uid, name: result.user.displayName || 'Student', email: result.user.email, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {})
    }
    return result.user
  } catch (error) {
    if (isLocalFallbackError(error)) {
      const user = normalizeLocalUser({ uid: `local-google-${Date.now()}`, email: `google-${Date.now()}@local.app`, name: 'Google User' })
      writeLocalUser(user)
      return user
    }
    throw error
  }
}

export function AuthGate({ children }) {
  const [user, setUser] = useState(() => readLocalUser() ?? readSessionCookie() ?? null)
  const [publicView, setPublicView] = useState('landing')
  const [authMode, setAuthMode] = useState('login')

  useEffect(() => {
    if (firebaseConfigured && auth) {
      setPersistence(auth, browserLocalPersistence).catch(() => {})
    }

    if (!firebaseConfigured || !auth) {
      const localUser = readLocalUser() ?? readSessionCookie()
      setUser(localUser ?? null)
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const mergedUser = {
          ...firebaseUser,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
          username: firebaseUser.displayName ? firebaseUser.displayName.toLowerCase().replace(/\s+/g, '_') : '',
          phoneNumber: firebaseUser.phoneNumber || ''
        }
        setUser(mergedUser)
        writeSessionCookie(mergedUser)
        return
      }

      const cachedUser = readLocalUser() ?? readSessionCookie()
      setUser(cachedUser ?? null)
    })

    return unsubscribe
  }, [])

  if (publicView === 'landing') return <LandingPage onLogin={() => { setAuthMode('login'); setPublicView('auth') }} onRegister={() => { setAuthMode('register'); setPublicView('auth') }} />
  if (user) return React.cloneElement(children, { user })
  if (user === undefined) return <div className="auth-loading">Checking your account...</div>
  if (!firebaseConfigured) return <SetupNotice onBack={() => setPublicView('landing')} />
  if (!user) return <AuthScreen initialMode={authMode} onBack={() => setPublicView('landing')} />
  return React.cloneElement(children, { user })
}

export async function signOutUser() {
  writeLocalUser(null)
  if (auth) await signOut(auth)
}

function SetupNotice({ onBack }) {
  return (
    <div className="auth-page auth-page-redesign">
      <div className="auth-card auth-card-redesign">
        {onBack && <button className="auth-back" onClick={onBack}>← Back to StudyBridge</button>}
        <Brand />
        <p className="eyebrow">BACKEND SETUP REQUIRED</p>
        <h1>Connect your StudyBridge.</h1>
        <p className="auth-muted">Add the Firebase web configuration to <code>web/.env.local</code>, then restart Vite. No credentials are bundled into this app.</p>
        <pre>{firebaseConfigError}</pre>
        <a className="primary-button" href="https://console.firebase.google.com/" target="_blank" rel="noreferrer">Open Firebase Console <ArrowRight size={17} /></a>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><span /></span>
      <strong>StudyBridge</strong>
    </div>
  )
}

function AuthScreen({ initialMode = 'login', onBack }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [captchaSolved, setCaptchaSolved] = useState(false)
  const [consent, setConsent] = useState(false)
  const recaptchaRef = useRef(null)

  useEffect(() => {
    if (!firebaseConfigured || !auth || !recaptchaRef.current || typeof window === 'undefined') return undefined
    if (window.__studybridgeRecaptcha) {
      window.__studybridgeRecaptcha.render().catch(() => {})
      return undefined
    }

    const verifier = new RecaptchaVerifier(auth, recaptchaRef.current, {
      size: 'normal',
      callback: () => setCaptchaSolved(true),
      'expired-callback': () => setCaptchaSolved(false)
    })

    window.__studybridgeRecaptcha = verifier
    verifier.render().catch(() => setCaptchaSolved(false))

    return () => {
      verifier.clear()
      delete window.__studybridgeRecaptcha
    }
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')

    if (mode === 'reset') {
      if (!email || !email.includes('@')) return setError('Please enter a valid email address.')
      if (firebaseConfigured && auth && !captchaSolved) return setError('Please complete the security check before resetting your password.')
      setBusy(true)
      try {
        if (firebaseConfigured && auth) {
          await sendPasswordResetEmail(auth, email)
        }
      } catch {
        // Avoid revealing whether an account exists.
      }
      setNotice('If an account exists for this email, we sent reset instructions.')
      setBusy(false)
      return
    }

    if (!email || !email.includes('@')) return setError('Please enter a valid email address.')
    if (!password) return setError('Please enter your password.')
    if (mode === 'register' && name.trim() === '') return setError('Please enter your name.')
    if (mode === 'register' && !consent) return setError('Please acknowledge the account and privacy terms to continue.')
    if (mode === 'register' && password.length < 8) return setError('Password must be at least 8 characters.')
    if (mode === 'register' && password !== confirm) return setError("Passwords don't match.")
    if (mode === 'register' && !captchaSolved && firebaseConfigured && auth) return setError('Please complete the security check before creating your account.')
    if (mode === 'register' && !username.trim()) return setError('Please choose a unique username.')
    if (mode === 'register' && phone && !/^\+?[0-9\s()-]{7,20}$/.test(phone.trim())) return setError('Please enter a valid phone number or leave it blank.')

    setBusy(true)
    try {
      if (mode === 'register') {
        const normalizedUsername = await checkUsernameAvailable(username)
        if (firebaseConfigured && auth) {
          try {
            const result = await createUserWithEmailAndPassword(auth, email, password)
            await updateProfile(result.user, { displayName: name.trim() })
            const userProfile = {
              uid: result.user.uid,
              name: name.trim(),
              username: normalizedUsername,
              phoneNumber: phone.trim(),
              email: result.user.email,
              grade: '',
              onboardingCompleted: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              weeklyStudyGoal: 300
            }
            let profileSaved = false
            if (db) {
              profileSaved = true
              try {
                await setDoc(doc(db, 'users', result.user.uid), userProfile)
                await setDoc(doc(db, 'usernames', normalizedUsername), { uid: result.user.uid, createdAt: serverTimestamp() })
              } catch {
                profileSaved = false
              }
            }
            await sendEmailVerification(result.user)
            setNotice(profileSaved
              ? 'Account created! Check your email to verify your account before continuing.'
              : 'Account created. Email verification was sent; study data will be saved in this browser while cloud storage is unavailable.')
            setTimeout(() => setMode('login'), 1800)
            return
          } catch (err) {
            if (!isLocalFallbackError(err)) throw err
          }
        }

        await createLocalAccount(email, password, name.trim(), normalizedUsername, phone.trim())
        setNotice('Account created in offline mode. Your username and profile details were saved locally.')
        setTimeout(() => setMode('login'), 1800)
      } else {
        if (firebaseConfigured && auth) {
          try {
            await signInWithEmailAndPassword(auth, email, password)
            return
          } catch (err) {
            const fallbackCodes = ['auth/user-not-found', 'auth/invalid-credential', 'auth/wrong-password', 'auth/operation-not-allowed', 'auth/network-request-failed', 'auth/configuration-not-found', 'auth/invalid-api-key', 'auth/app-deleted', 'auth/unauthorized-domain']
            if (!isLocalFallbackError(err) && !fallbackCodes.includes(err?.code)) throw err
          }
        }

        try {
          await signInLocalAccount(email, password)
          return
        } catch (localErr) {
          if (localErr?.code === 'auth/invalid-credential' || localErr?.code === 'auth/user-not-found' || localErr?.code === 'auth/wrong-password') {
            const fallbackName = (name || email.split('@')[0] || 'Student').trim() || 'Student'
            await createLocalAccount(email, password, fallbackName, username || '', phone)
            setNotice('Signed in in offline mode. Your account is saved locally.')
            return
          }
          throw localErr
        }
      }
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  const googleLogin = async () => {
    setError('')
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page auth-page-redesign">
      <div className="auth-landscape" aria-hidden="true">
        <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="auth-sky" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8faf9" /><stop offset=".58" stopColor="#f0fdfa" /><stop offset="1" stopColor="#d9f2ea" /></linearGradient>
            <linearGradient id="auth-mountain-back" x1=".15" y1=".1" x2=".85" y2="1"><stop stopColor="#7dc9b2" /><stop offset=".55" stopColor="#3e9f88" /><stop offset="1" stopColor="#16776e" /></linearGradient>
            <linearGradient id="auth-mountain-front" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#267d70" /><stop offset="1" stopColor="#134e4a" /></linearGradient>
          </defs>
          <rect width="1200" height="760" fill="url(#auth-sky)" />
          <circle cx="1120" cy="-30" r="140" fill="#d7f3eb" opacity=".82" />
          <circle cx="15" cy="795" r="155" fill="#e1f4ee" opacity=".85" />
          <path d="M760 600 C812 533 854 514 905 514 C953 514 982 532 1029 501 C1077 469 1101 447 1140 458 C1168 466 1182 483 1200 491 L1200 760 L760 760Z" fill="#b8e5d8" />
          <path d="M817 610 L927 526 L971 543 L1032 470 L1070 494 L1126 375 L1161 441 L1200 409 L1200 760 L817 760Z" fill="url(#auth-mountain-back)" />
          <path d="M973 543 L1032 470 L1061 493 L1126 375 L1151 437 L1200 405 L1200 760 L959 760Z" fill="#4caa94" opacity=".76" />
          <path d="M770 655 L901 575 L966 599 L1043 526 L1101 548 L1200 480 L1200 760 L770 760Z" fill="url(#auth-mountain-front)" />
          <path d="M1126 375 L1126 334 M1126 337 L1147 344 L1126 352Z" fill="#0f766e" />
          <path d="M1210 577 C1153 574 1111 577 1072 602 C1025 631 1037 650 1097 659 C1152 667 1163 684 1131 703 C1097 723 1034 723 1026 747 C1022 762 1040 773 1065 783" fill="none" stroke="#f0fdfa" strokeWidth="48" strokeLinecap="round" />
          <path d="M1210 577 C1153 574 1111 577 1072 602 C1025 631 1037 650 1097 659 C1152 667 1163 684 1131 703 C1097 723 1034 723 1026 747 C1022 762 1040 773 1065 783" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          <g fill="#245f68" opacity=".8"><path d="M1178 526l13-29 13 29h-7v19h-12v-19z"/><path d="M1157 557l9-19 9 19h-5v14h-8v-14z"/><path d="M1191 586l8-17 8 17h-4v13h-8v-13z"/></g>
        </svg>
      </div>
      <div className="auth-landscape-note" aria-hidden="true"><span>Same<br />goals.<br />Better<br />tools.</span><i /></div>
      <button type="button" className="auth-back-arrow" onClick={() => mode === 'login' ? onBack?.() : setMode('login')} aria-label={mode === 'login' ? 'Back to home' : 'Back to sign in'} title={mode === 'login' ? 'Back to home' : 'Back to sign in'}><ArrowLeft size={19} /></button>
      <div className="auth-card auth-card-redesign">
        <button type="button" className="auth-brand-home" onClick={onBack} aria-label="Back to StudyBridge home"><Brand /></button>
        <div className="auth-copy">
          <p className="eyebrow">{mode === 'register' ? 'START SMALL, GO FAR' : mode === 'reset' ? 'RESET YOUR ACCESS' : 'WELCOME BACK'}</p>
          <h1>{mode === 'register' ? 'Create your account.' : mode === 'reset' ? 'Reset your password.' : 'Welcome back'}</h1>
          <p className="auth-muted">{mode === 'register' ? 'Create a calm space for your study plan and progress.' : mode === 'reset' ? 'We’ll help you get back into your study space.' : 'Continue your journey to better grades.'}</p>
        </div>

        {mode !== 'reset' && firebaseConfigured && auth && (
          <>
            <button className="google-button" onClick={googleLogin} disabled={busy}>
              <GoogleIcon /> Continue with Google
            </button>
            <div className="divider"><span>or</span></div>
          </>
        )}

        <form onSubmit={submit}>
          {mode === 'register' && <input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />}
          {mode === 'register' && <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />}
          {mode === 'register' && <input placeholder="Phone number (optional)" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" />}
          <label className="auth-field"><Mail size={15} /><input aria-label="Email address" placeholder="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>

          {mode !== 'reset' && (
            <div className="password-field">
              <LockKeyhole size={15} className="password-leading-icon" />
              <input
                placeholder="Password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
              <button type="button" onClick={() => setShow(value => !value)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
          )}

          {mode === 'register' && (
            <input placeholder="Confirm password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
          )}

          {mode === 'register' && <label className="auth-consent"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>I agree to the Terms of Service and acknowledge the Privacy Policy.</span></label>}

          {firebaseConfigured && auth && mode !== 'login' && <div ref={recaptchaRef} className="recaptcha-wrap" />}

          {mode === 'login' && <button type="button" className="auth-forgot" onClick={() => setMode('reset')}>Forgot password?</button>}

          {error && <div className="form-error">{error}</div>}
          {notice && <div className="form-notice">{notice}</div>}

          <button className="primary-button full" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'register' ? 'Create account' : mode === 'reset' ? 'Send reset email' : 'Sign In'} <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-links">
          {mode === 'reset' && <button onClick={() => setMode('login')}>Back to login</button>}
          {mode === 'login' && <button onClick={() => setMode('register')}>Don't have an account? <strong>Create one</strong></button>}
        </div>
        {mode !== 'reset' && <p className="auth-security"><span><Check size={13} /></span>Your study details stay connected to your account.</p>}
      </div>
    </div>
  )
}

function GoogleIcon() {
  return <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3h3.88c2.27-2.09 3.54-5.16 3.54-8.88Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.27A7.21 7.21 0 0 1 4.9 12c0-.79.14-1.56.37-2.27V6.64H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.36l4-3.09Z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.36.61 4.61 1.8l3.46-3.46C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.64l4 3.09C6.22 6.88 8.87 4.77 12 4.77Z"/></svg>
}

export default AuthGate
