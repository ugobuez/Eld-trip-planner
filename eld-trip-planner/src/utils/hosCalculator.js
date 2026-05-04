/**
 * Frontend HOS calculator — mirrors backend logic for offline preview.
 * Primary calculation happens on the backend; this is a utility helper.
 */

export const formatDuration = (hours) => {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export const formatTime = (isoStr) => {
  if (!isoStr) return '--'
  const d = new Date(isoStr)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export const formatDate = (isoStr) => {
  if (!isoStr) return '--'
  const d = new Date(isoStr)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export const stopColor = (type) => ({
  start:   '#10b981',
  pickup:  '#3b82f6',
  dropoff: '#ef4444',
  fuel:    '#f59e0b',
  rest:    '#8b5cf6',
  break:   '#eab308',
}[type] || '#6b7280')

export const stopEmoji = (type) => ({
  start:   '🟢',
  pickup:  '🔵',
  dropoff: '🔴',
  fuel:    '⛽',
  rest:    '🟣',
  break:   '🟡',
}[type] || '📍')

export const stopLabel = (type) => ({
  start:   'Start',
  pickup:  'Pickup',
  dropoff: 'Dropoff',
  fuel:    'Fuel Stop',
  rest:    'Rest Stop',
  break:   '30-min Break',
}[type] || type)
