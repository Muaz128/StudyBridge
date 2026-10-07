import React, { useEffect, useRef, useState } from 'react'
import { ImagePlus, LoaderCircle, Send, Sparkles, X } from 'lucide-react'
import { createCoachChat } from './coachAI'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxImageBytes = 6 * 1024 * 1024
const maxTotalBytes = 12 * 1024 * 1024
const maxImages = 3

function explainNovaFailure(error) {
  const details = `${error?.code || ''} ${error?.message || ''} ${error?.status || ''}`.toLowerCase()

  if (/resource-exhausted|quota|rate.?limit|429/.test(details)) {
    return { message: 'Nova has reached Gemini’s current free-tier request limit. Try again later.', setup: '' }
  }
  if (/api.?not.?enabled|service.?disabled|enable.*ai logic/.test(details)) {
    return { message: 'Nova is not enabled for this Firebase project yet.', setup: 'Enable Firebase AI Logic with the Gemini Developer API in Firebase Console.' }
  }
  if (/app.?check|attestation/.test(details)) {
    return { message: 'Nova could not verify this app. Refresh and try again.', setup: 'Check the reCAPTCHA Enterprise key and allowed domain in Firebase App Check.' }
  }
  if (/\b(500|502|503|504)\b|internal.*server|server.*error/.test(details)) {
    return { message: 'Gemini returned a temporary server error. Your prompt is still here; try again shortly.', setup: '' }
  }
  if (/401|403|unauthorized|permission denied/.test(details)) {
    return { message: 'Firebase rejected Nova’s request. Refresh and try again; if it continues, check Firebase AI Logic and App Check settings.', setup: '' }
  }
  if (/network|fetch|unavailable|timeout|503/.test(details)) {
    return { message: 'Nova cannot reach Gemini right now. Check your connection and try again.', setup: '' }
  }
  return { message: 'Nova could not complete that request. Please try again in a moment.', setup: '' }
}

function fileToInlineImage(file) {
  return file.arrayBuffer().then(buffer => {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
    }
    return { inlineData: { mimeType: file.type, data: btoa(binary) } }
  })
}

export default function CoachChat({ user, recommended, weakest }) {
  const [messages, setMessages] = useState([{ role: 'assistant', text: `Hi ${user.displayName?.split(' ')[0] || 'there'}! I'm Nova. Ask me about a topic, share a study question, or attach an image and we'll work through it together.` }])
  const [draft, setDraft] = useState('')
  const [attachments, setAttachments] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [setupError, setSetupError] = useState('')
  const chatRef = useRef(null)
  const fileInputRef = useRef(null)
  const scrollRef = useRef(null)
  const setupUrl = setupError.toLowerCase().includes('app check')
    ? 'https://console.firebase.google.com/project/studybridge-150a0/appcheck/apps'
    : 'https://console.firebase.google.com/project/studybridge-150a0/ailogic'

  useEffect(() => {
    let active = true
    const context = `Recommended topic: ${recommended.topic} in ${recommended.subject}. Current area to strengthen: ${weakest?.name || 'not available'}${weakest?.subject ? ` in ${weakest.subject}` : ''}.`
    try {
      chatRef.current = createCoachChat(context)
    } catch {
      setSetupError('Firebase AI Logic is not available yet. Enable it in your Firebase project to connect Nova to Gemini.')
    }
    return () => { active = false }
  }, [recommended.subject, recommended.topic, weakest?.name, weakest?.subject])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, busy])

  const addImages = event => {
    const selected = Array.from(event.target.files || [])
    event.target.value = ''
    if (!selected.length) return
    const currentBytes = attachments.reduce((sum, item) => sum + item.file.size, 0)
    const next = []
    let total = currentBytes

    for (const file of selected) {
      if (!allowedTypes.has(file.type)) {
        setError('Use a PNG, JPEG, or WebP image.')
        continue
      }
      if (file.size > maxImageBytes || total + file.size > maxTotalBytes) {
        setError('Each image must be under 6 MB, with 12 MB total per message.')
        continue
      }
      if (attachments.length + next.length >= maxImages) {
        setError('Attach up to 3 images per message.')
        break
      }
      total += file.size
      next.push({ file, preview: URL.createObjectURL(file) })
    }
    if (next.length) {
      setError('')
      setAttachments(current => [...current, ...next])
    }
  }

  const removeImage = index => setAttachments(current => {
    URL.revokeObjectURL(current[index].preview)
    return current.filter((_, itemIndex) => itemIndex !== index)
  })

  const send = async event => {
    event.preventDefault()
    const text = draft.trim()
    if (busy || (!text && !attachments.length)) return
    if (!chatRef.current) {
      setError(setupError || 'Nova is connecting. Please try again in a moment.')
      return
    }

    const sentAttachments = attachments
    setMessages(current => [...current, { role: 'user', text, images: sentAttachments.map(item => item.preview) }])
    setDraft('')
    setAttachments([])
    setError('')
    setSetupError('')
    setBusy(true)

    try {
      const imageParts = await Promise.all(sentAttachments.map(item => fileToInlineImage(item.file)))
      const parts = [...(text ? [{ text }] : []), ...imageParts]
      const result = await chatRef.current.sendMessage(parts)
      setMessages(current => [...current, { role: 'assistant', text: result.response.text() || 'I could not generate a response for that. Try asking another way.' }])
    } catch (requestError) {
      const failure = explainNovaFailure(requestError)
      setSetupError(failure.setup)
      setError(failure.message)
      setDraft(text)
    } finally {
      sentAttachments.forEach(item => URL.revokeObjectURL(item.preview))
      setBusy(false)
    }
  }

  return <section className="content nova-content" aria-labelledby="nova-title">
    <div className="nova-chat">
      <header className="nova-header">
        <span className="nova-mark"><Sparkles size={19} /></span>
        <div><span className="eyebrow">YOUR AI STUDY PARTNER</span><h2 id="nova-title">Nova</h2></div>
        <span className="nova-model-label">Gemini · free tier</span>
      </header>
      {setupError && <div className="nova-setup"><span>{setupError}</span><a href={setupUrl} target="_blank" rel="noreferrer">Open Firebase settings</a></div>}
      <div className="nova-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message, index) => <article className={`nova-message ${message.role}`} key={`${message.role}-${index}`}>
          <span className="nova-message-name">{message.role === 'assistant' ? 'Nova' : 'You'}</span>
          {message.text && <p>{message.text}</p>}
          {message.images?.length > 0 && <div className="nova-message-images">{message.images.map((src, imageIndex) => <img src={src} alt={`Uploaded image ${imageIndex + 1}`} key={src} />)}</div>}
        </article>)}
        {busy && <div className="nova-thinking"><LoaderCircle size={15} className="nova-spinner" /> Nova is thinking</div>}
      </div>
      {error && <p className="nova-error" role="alert">{error}</p>}
      <form className="nova-composer" onSubmit={send}>
        {attachments.length > 0 && <div className="nova-attachments">{attachments.map((item, index) => <div className="nova-attachment" key={item.preview}><img src={item.preview} alt={item.file.name} /><button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => removeImage(index)}><X size={13} /></button></div>)}</div>}
        <div className="nova-input-row">
          <input ref={fileInputRef} className="nova-file-input" type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={addImages} />
          <button className="nova-attach-button" type="button" aria-label="Attach images" title="Attach images" onClick={() => fileInputRef.current?.click()}><ImagePlus size={18} /></button>
          <textarea value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask Nova about a topic or attach an image..." rows={1} aria-label="Message Nova" onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit() } }} />
          <button className="nova-send-button" type="submit" disabled={busy || (!draft.trim() && !attachments.length)} aria-label="Send message"><Send size={16} /></button>
        </div>
        <small>PNG, JPEG, or WebP · up to 3 images · Gemini Developer API</small>
      </form>
    </div>
  </section>
}