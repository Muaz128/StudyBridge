const DAY = 86400000

export function dayKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function fromDayKey(key) {
  const [year, month, day] = String(key).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function addDays(days, from = new Date()) {
  return new Date(from.getTime() + days * DAY)
}

export function daysBetween(key, from = new Date()) {
  return Math.round((fromDayKey(key).setHours(0, 0, 0, 0) - new Date(from).setHours(0, 0, 0, 0)) / DAY)
}

export function longDate(value = new Date()) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(value)
}

export function shortDate(key) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(fromDayKey(key))
}

export function weekdayLabel(value) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(value)
}

export function relativeDay(key) {
  const diff = daysBetween(key)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < 0) return `${Math.abs(diff)} days late`
  if (diff < 7) return `In ${diff} days`
  return shortDate(key)
}

export function lastDays(count) {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => addDays(index - (count - 1), today))
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 5) return 'Still up'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function formatMinutes(total) {
  const minutes = Math.max(0, Math.round(total || 0))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function clock(seconds) {
  const safe = Math.max(0, Math.floor(seconds))
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}
