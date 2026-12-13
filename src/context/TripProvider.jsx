import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { sendMutation } from '../services/api'
import { readTrip, writeTrip } from '../services/storage'
import { getEntityFromTrip } from '../utils/helpers'
import { createInitialState, tripReducer } from './tripReducer'

const TripContext = createContext(null)


function prepareMutation(mutation, trip) {
  const payload = mutation.payload || {}
  const timestamp = new Date().toISOString()
  if (mutation.type === 'UPDATE_ACTIVITY') {
    const current = trip.activities.find((activity) => activity.id === payload.id)
    return {
      ...mutation,
      payload: {
        ...payload,
        changes: {
          ...payload.changes,
          version: Number(current?.version || 0) + 1,
          lastModifiedAt: timestamp,
        },
      },
    }
  }
  if (['RENAME_DAY', 'ARCHIVE_DAY'].includes(mutation.type)) {
    const current = trip.days.find((day) => day.id === payload.id)
    return {
      ...mutation,
      payload: {
        ...payload,
        version: Number(current?.version || 0) + 1,
        lastModifiedAt: timestamp,
      },
    }
  }
  if (mutation.type === 'UPDATE_BUDGET') {
    return { ...mutation, payload: { ...payload, lastModifiedAt: timestamp } }
  }
  if (['MOVE_ACTIVITY', 'DELETE_ACTIVITY'].includes(mutation.type)) {
    const current = trip.activities.find((activity) => activity.id === payload.id)
    return {
      ...mutation,
      payload: {
        ...payload,
        version: Number(current?.version || 0) + 1,
        lastModifiedAt: timestamp,
      },
    }
  }
  return mutation
}

function describeMutation(mutation) {
  const payload = mutation.payload || {}
  if (['ADD_DAY', 'RENAME_DAY', 'ARCHIVE_DAY'].includes(mutation.type)) {
    return { entityType: 'day', entityId: payload.id }
  }
  if (['ADD_ACTIVITY', 'UPDATE_ACTIVITY', 'DELETE_ACTIVITY', 'MOVE_ACTIVITY'].includes(mutation.type)) {
    return { entityType: 'activity', entityId: payload.id }
  }
  return { entityType: 'trip', entityId: 'trip' }
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, undefined, createInitialState)
  const [toast, setToast] = useState(null)
  const stateRef = useRef(state)
  const syncChainRef = useRef(Promise.resolve())
  const inFlightRef = useRef(new Set())
  const conflictLockRef = useRef(false)

  stateRef.current = state

  const notify = useCallback((message, kind = 'info') => {
    setToast({ id: Date.now(), message, kind })
  }, [])
  const clearToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    dispatch({ type: 'HYDRATE', payload: readTrip() })
  }, [])

  useEffect(() => {
    if (state.hydrated) writeTrip(state)
  }, [state, state.hydrated])

  const syncOne = useCallback(async (queueItem) => {
    if (!navigator.onLine) return false
    if (conflictLockRef.current || stateRef.current.sync.conflict) return false
    dispatch({ type: 'SET_SYNC_STATUS', status: 'syncing' })
    try {
      const result = await sendMutation(queueItem)
      if (result.status === 409) {
        conflictLockRef.current = true
        const local = getEntityFromTrip(stateRef.current.trip, queueItem.entityType, queueItem.entityId)
        const localDraft = local || queueItem.mutation.payload?.changes || queueItem.mutation.payload
        dispatch({
          type: 'SET_CONFLICT',
          conflict: {
            queueId: queueItem.id,
            entityType: queueItem.entityType,
            entityId: queueItem.entityId,
            localDraft,
            serverVersion: result.data.serverEntity,
          },
        })
        notify('A sync conflict needs your decision.', 'warning')
        return false
      }
      if (result.data.resolution === 'server-wins') {
        dispatch({
          type: 'APPLY_SERVER_VERSION',
          entityType: queueItem.entityType,
          entityId: queueItem.entityId,
          serverEntity: result.data.serverEntity,
        })
      }
      dispatch({ type: 'ACK_MUTATION', id: queueItem.id })
      return true
    } catch (error) {
      if (!navigator.onLine) {
        dispatch({ type: 'SET_SYNC_STATUS', status: 'pending' })
        notify('Connection lost. Your change remains saved on this device.', 'warning')
        return false
      }
      dispatch({ type: 'ROLLBACK', id: queueItem.id })
      notify(`${error.message} The optimistic change was rolled back.`, 'error')
      return false
    }
  }, [notify])

  const queueSync = useCallback((queueItem) => {
    if (inFlightRef.current.has(queueItem.id)) return
    inFlightRef.current.add(queueItem.id)
    syncChainRef.current = syncChainRef.current
      .then(() => syncOne(queueItem))
      .catch(() => undefined)
      .finally(() => inFlightRef.current.delete(queueItem.id))
  }, [syncOne])

  const flushPending = useCallback(() => {
    if (!navigator.onLine) return
    stateRef.current.sync.queue.forEach((item) => queueSync(item))
  }, [queueSync])

  useEffect(() => {
    if (!state.hydrated) return undefined
    const handleOnline = () => {
      dispatch({ type: 'SET_ONLINE', online: true })
      notify('Connection restored. Syncing saved changes.', 'success')
      flushPending()
    }
    const handleOffline = () => {
      dispatch({ type: 'SET_ONLINE', online: false })
      notify('You are offline. Changes will stay on this device.', 'warning')
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    const intervalId = window.setInterval(flushPending, 45000)
    dispatch({ type: 'SET_ONLINE', online: navigator.onLine })
    if (navigator.onLine) flushPending()
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.clearInterval(intervalId)
    }
  }, [flushPending, notify, state.hydrated])

  const mutate = useCallback((mutation) => {
    const preparedMutation = prepareMutation(mutation, stateRef.current.trip)
    const details = describeMutation(preparedMutation)
    const queueItem = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      mutation: preparedMutation,
      ...details,
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'MUTATE', mutation: preparedMutation, queueItem })
    if (navigator.onLine) queueSync(queueItem)
    else notify('Saved on this device. It will sync when you reconnect.', 'info')
  }, [notify, queueSync])

  const undo = useCallback(() => {
    if (!stateRef.current.history.past.length) return
    dispatch({ type: 'UNDO' })
    notify('Last change undone.', 'info')
  }, [notify])

  const redo = useCallback(() => {
    if (!stateRef.current.history.future.length) return
    dispatch({ type: 'REDO' })
    notify('Change restored.', 'info')
  }, [notify])

  const resolveConflict = useCallback(async (choice) => {
    const conflict = stateRef.current.sync.conflict
    if (!conflict) return
    if (choice === 'dismiss') {
      conflictLockRef.current = false
      dispatch({ type: 'CLEAR_CONFLICT' })
      notify('Conflict left unresolved. It will be checked again during the next sync.', 'warning')
      return
    }
    if (choice === 'server') {
      conflictLockRef.current = false
      dispatch({
        type: 'USE_SERVER_VERSION',
        queueId: conflict.queueId,
        entityType: conflict.entityType,
        entityId: conflict.entityId,
        serverEntity: conflict.serverVersion,
      })
      notify('The server version was applied.', 'success')
      stateRef.current.sync.queue.filter((item) => item.id !== conflict.queueId).forEach(queueSync)
      return
    }
    const queueItem = stateRef.current.sync.queue.find((item) => item.id === conflict.queueId)
    if (queueItem) {
      try {
        await sendMutation(queueItem, true)
        dispatch({ type: 'ACK_MUTATION', id: queueItem.id })
        dispatch({ type: 'CLEAR_CONFLICT' })
        conflictLockRef.current = false
        notify('Your version was saved.', 'success')
        stateRef.current.sync.queue.filter((item) => item.id !== conflict.queueId).forEach(queueSync)
      } catch (error) {
        notify(error.message, 'error')
      }
    } else {
      conflictLockRef.current = false
      dispatch({ type: 'CLEAR_CONFLICT' })
    }
  }, [notify, queueSync])

  const value = useMemo(() => ({
    state,
    mutate,
    undo,
    redo,
    toast,
    clearToast,
    notify,
    resolveConflict,
    canUndo: state.history.past.length > 0,
    canRedo: state.history.future.length > 0,
  }), [state, mutate, undo, redo, toast, clearToast, notify, resolveConflict])

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrip() {
  const context = useContext(TripContext)
  if (!context) throw new Error('useTrip must be used inside TripProvider')
  return context
}
