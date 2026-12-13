import { memo, useEffect, useMemo, useRef, useState } from 'react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { formatDuration, formatMoney } from '../utils/helpers'

const ROW_HEIGHT = 188
const VIEWPORT_HEIGHT = 620

function DayColumn({
  day,
  activities,
  rollup,
  currency,
  onRename,
  onArchive,
  onAddActivity,
  onViewActivity,
  onEditActivity,
  onDeleteActivity,
  onMoveActivity,
  onDragStart,
  onKeyboardMove,
}) {
  const [editing, setEditing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [scrollTop, setScrollTop] = useState(0)
  const listRef = useRef(null)
  const virtualized = activities.length > 30
  const startIndex = virtualized ? Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 2) : 0
  const visibleCount = virtualized ? Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + 4 : activities.length
  const visibleActivities = useMemo(
    () => activities.slice(startIndex, startIndex + visibleCount),
    [activities, startIndex, visibleCount],
  )
  const topSpace = virtualized ? startIndex * ROW_HEIGHT : 0
  const bottomSpace = virtualized ? Math.max(0, (activities.length - startIndex - visibleActivities.length) * ROW_HEIGHT) : 0

  useEffect(() => {
    setScrollTop(0)
    if (listRef.current) listRef.current.scrollTop = 0
  }, [activities])

  function handleDrop(event) {
    event.preventDefault()
    setDragActive(false)
    const activityId = event.dataTransfer.getData('text/plain')
    if (activityId) onMoveActivity(activityId, day.id, rollup.count)
  }

  return (
    <section
      onDragOver={(event) => event.preventDefault()}
      onDragEnter={() => setDragActive(true)}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragActive(false)
      }}
      onDrop={handleDrop}
      className={`surface min-w-0 rounded-[24px] border bg-[#fffefa] p-4 transition ${dragActive ? 'border-2 border-dashed border-[#c76548] bg-[#fff5ef]' : 'border-[#dce2dc]'}`}
      aria-label={`${day.title} itinerary column`}
    >
      <div className="mb-4 border-b border-[#e7ece6] pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {editing ? (
              <InlineEditor value={day.title} onSave={(title) => { onRename(day.id, title); setEditing(false) }} onCancel={() => setEditing(false)} />
            ) : (
              <h2 className="break-words text-base font-extrabold text-[#203946]">{day.title}</h2>
            )}
            <p className="mt-1 text-xs text-[#5f7075]">{activities.length} {activities.length === 1 ? 'activity' : 'activities'}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button type="button" onClick={() => setEditing(true)} className="rounded-lg px-2 py-1 text-xs font-bold text-[#466575] hover:bg-[#eff4f1]" aria-label={`Rename ${day.title}`}>Rename</button>
            <button type="button" onClick={() => onArchive(day)} className="rounded-lg px-2 py-1 text-xs font-bold text-[#a14e3b] hover:bg-[#fbefec]" aria-label={`Archive ${day.title}`}>Archive</button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#5e7076]">
          <span>{formatDuration(rollup.duration)}</span>
          <span>{formatMoney(rollup.cost, currency)}</span>
        </div>
        {rollup.duration > 720 && (
          <p role="status" aria-live="polite" className="mt-3 rounded-xl bg-[#fff0e8] px-3 py-2 text-xs font-bold text-[#9a482f]">
            Overpacked day · more than 12 hours scheduled
          </p>
        )}
      </div>

      <div
        ref={listRef}
        role={virtualized ? 'region' : undefined}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        className={virtualized ? 'overflow-y-auto pr-1' : 'space-y-3'}
        style={virtualized ? { maxHeight: VIEWPORT_HEIGHT } : undefined}
        aria-label={virtualized ? 'Scrollable virtualized activity list' : undefined}
      >
        {virtualized && <div style={{ height: topSpace }} aria-hidden="true" />}
        {visibleActivities.map((activity) => (
          <div
            key={activity.id}
            className={virtualized ? 'mb-3 h-[176px]' : 'mb-3'}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              event.stopPropagation()
              const draggedId = event.dataTransfer.getData('text/plain')
              setDragActive(false)
              if (draggedId) onMoveActivity(draggedId, day.id, activity.order)
            }}
          >
            <ActivityCard
              activity={activity}
              currency={currency}
              onView={onViewActivity}
              onEdit={onEditActivity}
              onDelete={onDeleteActivity}
              onDragStart={onDragStart}
              onKeyMove={onKeyboardMove}
            />
          </div>
        ))}
        {virtualized && <div style={{ height: bottomSpace }} aria-hidden="true" />}
        {!activities.length && (
          <div className="rounded-2xl border border-dashed border-[#d8e1da] bg-[#f8faf6] px-4 py-8 text-center">
            <p className="text-sm font-bold text-[#48616a]">Nothing planned here yet</p>
            <p className="mt-1 text-xs text-[#626f71]">Drop an activity or add a new one.</p>
          </div>
        )}
      </div>

      <button type="button" onClick={() => onAddActivity(day.id)} className="mt-4 w-full rounded-xl border border-dashed border-[#bdcec2] px-3 py-2.5 text-sm font-bold text-[#466b56] hover:bg-[#f1f6f1]">
        + Add to this day
      </button>
    </section>
  )
}

function areDayColumnPropsEqual(previous, next) {
  const sameActivities = previous.activities.length === next.activities.length &&
    previous.activities.every((activity, index) => activity === next.activities[index])
  const sameRollup = previous.rollup.duration === next.rollup.duration &&
    previous.rollup.cost === next.rollup.cost && previous.rollup.count === next.rollup.count
  return previous.day === next.day && sameActivities && sameRollup &&
    previous.currency === next.currency &&
    previous.onRename === next.onRename && previous.onArchive === next.onArchive &&
    previous.onAddActivity === next.onAddActivity && previous.onViewActivity === next.onViewActivity &&
    previous.onEditActivity === next.onEditActivity && previous.onDeleteActivity === next.onDeleteActivity &&
    previous.onMoveActivity === next.onMoveActivity && previous.onDragStart === next.onDragStart &&
    previous.onKeyboardMove === next.onKeyboardMove
}

export default memo(DayColumn, areDayColumnPropsEqual)
