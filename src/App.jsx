import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import ItineraryBoard from './components/ItineraryBoard'
import LoadingSkeleton from './components/LoadingSkeleton'
import Toast from './components/Toast'
import Toolbar from './components/Toolbar'
import { useTrip } from './context/TripProvider'
import { createActivity, createDay } from './context/tripReducer'
import { calculateRollup, filterActivities, isEditableTarget } from './utils/helpers'
import { validateBudget } from './utils/validators'

const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))
const ConflictModal = lazy(() => import('./components/ConflictModal'))
const ConfirmDialog = lazy(() => import('./components/ConfirmDialog'))

function AppWorkspace() {
  const { state, mutate, undo, redo, toast, clearToast, notify, resolveConflict, canUndo, canRedo } = useTrip()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [filtersReady, setFiltersReady] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('wayfarer-theme') || 'light')
  const [currency, setCurrency] = useState(() => localStorage.getItem('wayfarer-currency') || 'L.E.')
  const [modal, setModal] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  const trip = state.trip
  const activeDays = useMemo(() => trip.days.filter((day) => !day.archived), [trip.days])
  const totals = useMemo(() => calculateRollup(trip.activities), [trip.activities])
  const visibleActivities = useMemo(
    () => filterActivities(trip.activities, query, category),
    [trip.activities, query, category],
  )

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setQuery(params.get('q') || '')
    setCategory(params.get('tag') || '')
    setFiltersReady(true)
  }, [])

  useEffect(() => {
    if (!filtersReady) return
    const params = new URLSearchParams()
    if (category) params.set('tag', category)
    if (query.trim()) params.set('q', query.trim())
    const queryString = params.toString()
    const nextUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`
    window.history.replaceState({}, '', nextUrl)
  }, [query, category, filtersReady])

  useEffect(() => {
    document.documentElement.classList.toggle('dark-theme', theme === 'dark')
    localStorage.setItem('wayfarer-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('wayfarer-currency', currency)
  }, [currency])

  const openNewActivity = useCallback((dayId) => {
    if (!activeDays.length) {
      notify('Add a day before creating an activity.', 'warning')
      return
    }
    setModal({ activity: null, dayId: dayId || activeDays[0].id, mode: 'create' })
  }, [activeDays, notify])
  const openViewActivity = useCallback((activity) => setModal({ activity, dayId: activity.dayId, mode: 'view' }), [])
  const openEditActivity = useCallback((activity) => setModal({ activity, dayId: activity.dayId, mode: 'edit' }), [])
  const switchViewToEdit = useCallback(() => setModal((current) => current ? { ...current, mode: 'edit' } : current), [])

  useEffect(() => {
    function handleShortcuts(event) {
      if (!(event.ctrlKey || event.metaKey) || isEditableTarget(event.target)) return
      const key = event.key.toLowerCase()
      if (key === 'z') {
        event.preventDefault()
        undo()
      } else if (key === 'y') {
        event.preventDefault()
        redo()
      } else if (key === 'n') {
        event.preventDefault()
        openNewActivity()
      }
    }
    window.addEventListener('keydown', handleShortcuts)
    return () => window.removeEventListener('keydown', handleShortcuts)
  }, [undo, redo, openNewActivity])

  const handleActivitySave = useCallback((values) => {
    if (modal?.activity) {
      const { id } = modal.activity
      const { title, notes, duration, cost, category: nextCategory, dayId } = values
      mutate({
        type: 'UPDATE_ACTIVITY',
        payload: { id, changes: { title, notes, duration, cost, category: nextCategory, dayId } },
      })
      notify('Activity updated.', 'success')
    } else {
      const dayId = values.dayId || activeDays[0]?.id
      const order = trip.activities.filter((activity) => activity.dayId === dayId).length
      mutate({ type: 'ADD_ACTIVITY', payload: createActivity(values, dayId, order) })
      notify('Activity added to your itinerary.', 'success')
    }
    setModal(null)
  }, [activeDays, modal, mutate, notify, trip.activities])

  const handleAddDay = useCallback(() => {
    const number = trip.days.length + 1
    mutate({ type: 'ADD_DAY', payload: createDay(`Day ${number}`) })
    notify('A new day was added.', 'success')
  }, [trip.days.length, mutate, notify])

  const handleRenameDay = useCallback((id, title) => {
    mutate({ type: 'RENAME_DAY', payload: { id, title } })
    notify('Day title updated.', 'success')
  }, [mutate, notify])

  const requestDeleteActivity = useCallback((activity) => {
    setConfirmation({
      title: 'Delete this activity?',
      message: `“${activity.title}” will be removed from the itinerary. This can be undone with Undo.`,
      confirmLabel: 'Delete activity',
      onConfirm: () => {
        mutate({ type: 'DELETE_ACTIVITY', payload: { id: activity.id } })
        setConfirmation(null)
        notify('Activity deleted.', 'success')
      },
    })
  }, [mutate, notify])

  const requestArchiveDay = useCallback((day) => {
    setConfirmation({
      title: 'Archive this day?',
      message: `“${day.title}” will be hidden from the active itinerary. Its activities remain saved.`,
      confirmLabel: 'Archive day',
      onConfirm: () => {
        mutate({ type: 'ARCHIVE_DAY', payload: { id: day.id } })
        setConfirmation(null)
        notify('Day archived.', 'success')
      },
    })
  }, [mutate, notify])

  const handleMoveActivity = useCallback((id, dayId, order) => {
    mutate({ type: 'MOVE_ACTIVITY', payload: { id, dayId, order } })
    notify('Activity moved.', 'success')
  }, [mutate, notify])

  const handleKeyboardMove = useCallback((activity, direction) => {
    const currentIndex = activeDays.findIndex((day) => day.id === activity.dayId)
    const destination = activeDays[currentIndex + direction]
    if (!destination) {
      notify('There is no day in that direction.', 'info')
      return
    }
    const destinationCount = trip.activities.filter((item) => item.dayId === destination.id).length
    handleMoveActivity(activity.id, destination.id, destinationCount)
  }, [activeDays, trip.activities, handleMoveActivity, notify])

  const handleBudgetSave = useCallback((budget) => {
    if (!validateBudget(budget)) {
      notify('Enter a valid budget amount.', 'error')
      return
    }
    mutate({ type: 'UPDATE_BUDGET', payload: { budget } })
    notify('Trip budget updated.', 'success')
  }, [mutate, notify])

  const seedActivities = useCallback(() => {
    const firstDay = activeDays[0]
    if (!firstDay) {
      notify('Add a day before loading demo activities.', 'warning')
      return
    }
    const categories = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Activity']
    const samples = Array.from({ length: 520 }, (_, index) => createActivity({
      title: `Sample activity ${String(index + 1).padStart(3, '0')}`,
      notes: `Demo itinerary entry ${index + 1}. Use this dataset to inspect list performance and scrolling.`,
      duration: 30 + (index % 8) * 15,
      cost: (index % 12) * 45,
      category: categories[index % categories.length],
    }, firstDay.id, index))
    mutate({ type: 'REPLACE_TRIP', payload: { trip: { ...trip, activities: samples } } })
    notify('Loaded 520 sample activities for performance testing.', 'success')
  }, [activeDays, mutate, notify, trip])

  if (!state.hydrated) return <LoadingSkeleton />

  return (
    <div className="app-shell page-bg min-h-screen">
      <Header
        trip={trip}
        totals={totals}
        sync={state.sync}
        theme={theme}
        currency={currency}
        onThemeChange={setTheme}
        onCurrencyChange={setCurrency}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
      />
      <main className="mx-auto max-w-[1500px] space-y-5 px-5 py-7 md:px-8">
        <Toolbar
          trip={trip}
          totals={totals}
          currency={currency}
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
          onBudgetSave={handleBudgetSave}
          onAddActivity={openNewActivity}
          onAddDay={handleAddDay}
          onSeed={seedActivities}
        />

        {visibleActivities.length === 0 && trip.activities.length > 0 && (
          <div className="rounded-2xl border border-dashed border-[#cbd8d0] bg-[#fffefa] px-5 py-6 text-center" role="status" aria-live="polite">
            <p className="font-bold text-[#294653]">No activities match those filters.</p>
            <p className="mt-1 text-sm text-[#5f7075]">Try another search or clear the category filter.</p>
          </div>
        )}

        <p className="sr-only" aria-live="polite">Showing {visibleActivities.length} activities{query ? ` matching ${query}` : ''}{category ? ` in ${category}` : ''}.</p>

        <ItineraryBoard
          days={activeDays}
          allActivities={trip.activities}
          visibleActivities={visibleActivities}
          currency={currency}
          onRenameDay={handleRenameDay}
          onArchiveDay={requestArchiveDay}
          onAddActivity={openNewActivity}
          onViewActivity={openViewActivity}
          onEditActivity={openEditActivity}
          onDeleteActivity={requestDeleteActivity}
          onMoveActivity={handleMoveActivity}
          onKeyboardMove={handleKeyboardMove}
        />

        <footer className="flex flex-wrap items-center justify-between gap-2 px-1 pb-5 text-xs text-[#626f71]">
          <span>Wayfarer · Offline-first trip planning workspace</span>
          <span>Drag cards to move them · Alt + ← / → also moves between days</span>
        </footer>
      </main>

      <Suspense fallback={<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122b39]/30"><p className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#294653]">Opening details…</p></div>}>
        {modal && <ActivityDetailModal activity={modal.activity} days={activeDays} defaultDayId={modal.dayId} readOnly={modal.mode === 'view'} onSave={handleActivitySave} onEdit={switchViewToEdit} onClose={() => setModal(null)} />}
        {state.sync.conflict && <ConflictModal conflict={state.sync.conflict} onResolve={resolveConflict} />}
        {confirmation && <ConfirmDialog {...confirmation} onCancel={() => setConfirmation(null)} onConfirm={confirmation.onConfirm} />}
      </Suspense>
      <Toast toast={toast} onDismiss={clearToast} />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppWorkspace />
    </ErrorBoundary>
  )
}
