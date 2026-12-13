import { useCallback, useMemo } from 'react'
import DayColumn from './DayColumn'
import { calculateRollup } from '../utils/helpers'

export default function ItineraryBoard({
  days,
  allActivities,
  visibleActivities,
  currency,
  onRenameDay,
  onArchiveDay,
  onAddActivity,
  onViewActivity,
  onEditActivity,
  onDeleteActivity,
  onMoveActivity,
  onKeyboardMove,
}) {
  const visibleByDay = useMemo(() => {
    const result = new Map()
    days.forEach((day) => result.set(day.id, visibleActivities.filter((activity) => activity.dayId === day.id)))
    return result
  }, [days, visibleActivities])

  const rollups = useMemo(() => {
    const result = new Map()
    days.forEach((day) => {
      result.set(day.id, calculateRollup(allActivities.filter((activity) => activity.dayId === day.id)))
    })
    return result
  }, [days, allActivities])

  const handleDragStart = useCallback((event, activity) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', activity.id)
  }, [])

  if (!days.length) {
    return (
      <div className="rounded-[24px] border border-dashed border-[#cbd8d0] bg-[#fffefa] px-6 py-14 text-center">
        <p className="text-lg font-extrabold text-[#294653]">Your next day is waiting.</p>
        <p className="mt-2 text-sm text-[#6e7e83]">Add a day to start arranging your trip.</p>
      </div>
    )
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2 2xl:grid-cols-3">
      {days.map((day) => (
        <DayColumn
          key={day.id}
          day={day}
          activities={visibleByDay.get(day.id) || []}
          rollup={rollups.get(day.id) || { duration: 0, cost: 0, count: 0 }}
          currency={currency}
          onRename={onRenameDay}
          onArchive={onArchiveDay}
          onAddActivity={onAddActivity}
          onViewActivity={onViewActivity}
          onEditActivity={onEditActivity}
          onDeleteActivity={onDeleteActivity}
          onMoveActivity={onMoveActivity}
          onDragStart={handleDragStart}
          onKeyboardMove={onKeyboardMove}
        />
      ))}
    </div>
  )
}
