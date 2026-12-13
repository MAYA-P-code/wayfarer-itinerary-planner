import { createId, nowStamp } from '../utils/helpers.js'

function stampRecord(record) {
  return {
    ...record,
    version: Number(record.version || 0) + 1,
    lastModifiedAt: nowStamp(),
  }
}

export function createInitialTrip() {
  const firstDayId = createId()
  return {
    id: createId(),
    name: 'A few days in Alexandria',
    destination: 'Alexandria, Egypt',
    budget: 12000,
    baseCurrency: 'EGP',
    days: [
      {
        id: firstDayId,
        title: 'Day 1 · Arrival',
        archived: false,
        version: 1,
        lastModifiedAt: nowStamp(),
      },
    ],
    activities: [
      {
        id: createId(),
        dayId: firstDayId,
        order: 0,
        title: 'Check in and settle down',
        notes: 'Leave some time to unpack and get comfortable.',
        duration: 60,
        cost: 0,
        category: 'Hotel',
        version: 1,
        lastModifiedAt: nowStamp(),
      },
      {
        id: createId(),
        dayId: firstDayId,
        order: 1,
        title: 'Walk along the Corniche',
        notes: 'A relaxed first look at the waterfront.',
        duration: 90,
        cost: 150,
        category: 'Sightseeing',
        version: 1,
        lastModifiedAt: nowStamp(),
      },
    ],
  }
}

export function createInitialState() {
  return {
    trip: createInitialTrip(),
    history: { past: [], future: [] },
    sync: { queue: [], conflict: null, online: true, status: 'ready' },
    hydrated: false,
  }
}

function applyMutation(trip, mutation) {
  const { type, payload = {} } = mutation
  switch (type) {
    case 'ADD_DAY':
      return { ...trip, days: [...trip.days, payload] }
    case 'RENAME_DAY':
      return {
        ...trip,
        days: trip.days.map((day) => day.id === payload.id ? stampRecord({ ...day, title: payload.title }) : day),
      }
    case 'ARCHIVE_DAY':
      return {
        ...trip,
        days: trip.days.map((day) => day.id === payload.id ? stampRecord({ ...day, archived: true }) : day),
      }
    case 'ADD_ACTIVITY':
      return { ...trip, activities: [...trip.activities, payload] }
    case 'UPDATE_ACTIVITY':
      return {
        ...trip,
        activities: trip.activities.map((activity) => activity.id === payload.id
          ? stampRecord({ ...activity, ...payload.changes })
          : activity),
      }
    case 'DELETE_ACTIVITY':
      return { ...trip, activities: trip.activities.filter((activity) => activity.id !== payload.id) }
    case 'MOVE_ACTIVITY': {
      const moving = trip.activities.find((activity) => activity.id === payload.id)
      if (!moving) return trip
      const withoutMoving = trip.activities.filter((activity) => activity.id !== payload.id)
      const destination = withoutMoving.filter((activity) => activity.dayId === payload.dayId)
      const insertionIndex = Math.max(0, Math.min(payload.order ?? destination.length, destination.length))
      destination.splice(insertionIndex, 0, { ...moving, dayId: payload.dayId })
      const affectedDays = new Set([moving.dayId, payload.dayId])
      const unaffected = withoutMoving.filter((activity) => !affectedDays.has(activity.dayId))
      const sourceRemainder = moving.dayId === payload.dayId
        ? []
        : withoutMoving.filter((activity) => activity.dayId === moving.dayId)
          .sort((a, b) => a.order - b.order)
          .map((activity, index) => stampRecord({ ...activity, order: index }))
      const normalizedDestination = destination.map((activity, index) => stampRecord({ ...activity, order: index }))
      return { ...trip, activities: [...unaffected, ...sourceRemainder, ...normalizedDestination] }
    }
    case 'UPDATE_BUDGET':
      return { ...trip, budget: Number(payload.budget) }
    case 'UPDATE_TRIP_DETAILS':
      return { ...trip, name: payload.name, destination: payload.destination }
    case 'REPLACE_TRIP':
      return payload.trip
    default:
      return trip
  }
}

function applyServerEntity(trip, entityType, entityId, serverEntity) {
  if (!serverEntity) return trip
  if (entityType === 'trip') return serverEntity.trip ? serverEntity.trip : { ...trip, ...serverEntity }
  if (entityType === 'day') {
    return {
      ...trip,
      days: trip.days.map((day) => day.id === entityId ? { ...day, ...serverEntity } : day),
    }
  }
  return {
    ...trip,
    activities: trip.activities.map((activity) => activity.id === entityId
      ? { ...activity, ...serverEntity }
      : activity),
  }
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': {
      const saved = action.payload
      return {
        ...state,
        trip: saved?.trip || state.trip,
        history: saved?.history || state.history,
        sync: { ...state.sync, queue: saved?.sync?.queue || [] },
        hydrated: true,
      }
    }
    case 'MUTATE': {
      const nextTrip = applyMutation(state.trip, action.mutation)
      const queueItem = { ...action.queueItem, beforeTrip: state.trip }
      return {
        ...state,
        trip: nextTrip,
        history: { past: [...state.history.past.slice(-29), state.trip], future: [] },
        sync: { ...state.sync, queue: [...state.sync.queue, queueItem], status: 'pending' },
      }
    }
    case 'ACK_MUTATION':
      return {
        ...state,
        sync: {
          ...state.sync,
          queue: state.sync.queue.filter((item) => item.id !== action.id),
          status: state.sync.queue.length <= 1 ? 'ready' : 'pending',
        },
      }
    case 'ROLLBACK': {
      const failed = state.sync.queue.find((item) => item.id === action.id)
      if (!failed) return state
      const remaining = state.sync.queue.filter((item) => item.id !== action.id)
      const restored = remaining.reduce((trip, item) => applyMutation(trip, item.mutation), failed.beforeTrip)
      return {
        ...state,
        trip: restored,
        history: { past: state.history.past.slice(0, -1), future: state.history.future },
        sync: { ...state.sync, queue: remaining, status: remaining.length ? 'pending' : 'error' },
      }
    }
    case 'SET_CONFLICT':
      return { ...state, sync: { ...state.sync, conflict: action.conflict, status: 'conflict' } }
    case 'CLEAR_CONFLICT':
      return { ...state, sync: { ...state.sync, conflict: null, status: state.sync.queue.length ? 'pending' : 'ready' } }
    case 'USE_SERVER_VERSION':
      return {
        ...state,
        trip: applyServerEntity(state.trip, action.entityType, action.entityId, action.serverEntity),
        sync: {
          ...state.sync,
          conflict: null,
          queue: state.sync.queue.filter((item) => item.id !== action.queueId),
          status: state.sync.queue.length <= 1 ? 'ready' : 'pending',
        },
      }
    case 'APPLY_SERVER_VERSION':
      return {
        ...state,
        trip: applyServerEntity(state.trip, action.entityType, action.entityId, action.serverEntity),
      }
    case 'SET_ONLINE':
      return { ...state, sync: { ...state.sync, online: action.online } }
    case 'SET_SYNC_STATUS':
      return { ...state, sync: { ...state.sync, status: action.status } }
    case 'UNDO': {
      if (!state.history.past.length) return state
      const previous = state.history.past[state.history.past.length - 1]
      return {
        ...state,
        trip: previous,
        history: { past: state.history.past.slice(0, -1), future: [state.trip, ...state.history.future] },
      }
    }
    case 'REDO': {
      if (!state.history.future.length) return state
      const next = state.history.future[0]
      return {
        ...state,
        trip: next,
        history: { past: [...state.history.past, state.trip], future: state.history.future.slice(1) },
      }
    }
    default:
      return state
  }
}

export function buildMutation(type, payload) {
  return { type, payload }
}

export function createDay(title) {
  return { id: createId(), title, archived: false, version: 1, lastModifiedAt: nowStamp() }
}

export function createActivity(values, dayId, order) {
  return {
    id: createId(),
    dayId,
    order,
    title: values.title.trim(),
    notes: values.notes?.trim() || '',
    duration: Number(values.duration),
    cost: Number(values.cost),
    category: values.category,
    version: 1,
    lastModifiedAt: nowStamp(),
  }
}
