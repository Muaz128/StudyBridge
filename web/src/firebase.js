import { initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_MESSAGING_SENDER_ID', 'VITE_FIREBASE_APP_ID']
const missing = required.filter(key => !import.meta.env[key])
const appCheckSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || import.meta.env.VITE_APP_CHECK_SITE_KEY || ''
const databaseId = import.meta.env.VITE_FIRESTORE_DATABASE_ID

export const firebaseConfigured = missing.length === 0
export const appCheckConfigured = Boolean(appCheckSiteKey)
export const firebaseConfigError = missing.length ? `Missing Firebase configuration: ${missing.join(', ')}` : ''

export const firebaseApp = firebaseConfigured ? initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}) : null

export const appCheck = firebaseApp && appCheckSiteKey
  ? initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true
    })
  : null

export const auth = firebaseApp ? getAuth(firebaseApp) : null
export const db = firebaseApp && databaseId ? getFirestore(firebaseApp, databaseId) : null
