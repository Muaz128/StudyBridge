import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai'
import { appCheckConfigured, firebaseApp } from './firebase'

export function createCoachChat(context) {
  if (!firebaseApp) throw new Error('Firebase is not configured for this app.')
  if (!appCheckConfigured) throw new Error('Firebase App Check is not configured. Add VITE_RECAPTCHA_SITE_KEY from the Firebase console, then restart the app.')

  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() })
  const model = getGenerativeModel(ai, {
    model: 'gemini-3.8-flash',
    systemInstruction: `You are Nova, the StudyBridge study coach. Help this student learn through clear explanations, useful questions, manageable study plans, and supportive feedback. Be concise, avoid doing graded work for them, and explain image-based questions step by step. Student context: ${context}`
  })

  return model.startChat()
}