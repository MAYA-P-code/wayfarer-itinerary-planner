export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.random() * 16 | 0
    const value = char === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

export function nowStamp() {
  return new Date().toISOString()
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (!hours) return `${remainder} min`
  if (!remainder) return `${hours} hr`
  return `${hours} hr ${remainder} min`
}

const currencyRates = { 'L.E.': 1, USD: 0.020, EUR: 0.018 }
const currencyCodes = { 'L.E.': 'EGP', USD: 'USD', EUR: 'EUR' }

export function formatMoney(value, currency = 'L.E.') {
  const converted = Number(value || 0) * currencyRates[currency]
  if (currency === 'L.E.') {
    return `${new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(converted)} L.E.`
  }
  const code = currencyCodes[currency] || 'EGP'
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: code,
    maximumFractionDigits: 0,
  }).format(converted)
}

export function calculateRollup(activities) {
  return activities.reduce(
    (total, activity) => ({
      duration: total.duration + Number(activity.duration || 0),
      cost: total.cost + Number(activity.cost || 0),
      count: total.count + 1,
    }),
    { duration: 0, cost: 0, count: 0 },
  )
}

export function filterActivities(activities, query, category) {
  const normalizedQuery = query.trim().toLowerCase()
  return activities.filter((activity) => {
    const matchesQuery = !normalizedQuery ||
      `${activity.title} ${activity.notes} ${activity.category}`.toLowerCase().includes(normalizedQuery)
    const matchesCategory = !category || activity.category === category
    return matchesQuery && matchesCategory
  })
}

export function isEditableTarget(target) {
  return Boolean(
    target?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]'),
  )
}

export function getEntityFromTrip(trip, entityType, entityId) {
  if (!entityId) return null
  if (entityType === 'trip') return trip
  if (entityType === 'day') return trip.days.find((day) => day.id === entityId) || null
  return trip.activities.find((activity) => activity.id === entityId) || null
}
