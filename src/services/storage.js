const STORAGE_KEY = 'wayfarer-trip-v1'

export function readTrip() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function writeTrip(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      trip: state.trip,
      history: state.history,
      sync: { queue: state.sync.queue },
    }))
    return true
  } catch {
    return false
  }
}

export function clearSavedTrip() {
  localStorage.removeItem(STORAGE_KEY)
}
