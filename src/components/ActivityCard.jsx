import { memo } from 'react'
import { formatDuration, formatMoney } from '../utils/helpers'

const categoryColors = {
  Transit: 'bg-[#e8eef7] text-[#385b83]',
  Food: 'bg-[#f8ebdc] text-[#87512c]',
  Sightseeing: 'bg-[#e7f1e9] text-[#38664a]',
  Hotel: 'bg-[#f0eafa] text-[#634b83]',
  Activity: 'bg-[#f8e7e5] text-[#8b4d43]',
}

function ActivityCard({ activity, currency, onView, onEdit, onDelete, onDragStart, onKeyMove }) {
  return (
    <article
      className="group h-full rounded-2xl border border-[#e0e5df] bg-white p-3.5 shadow-[0_2px_8px_rgba(31,55,65,0.035)] transition hover:-translate-y-0.5 hover:border-[#bdcfc4] hover:shadow-[0_8px_18px_rgba(31,55,65,0.07)] focus-within:border-[#c76548]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${categoryColors[activity.category] || categoryColors.Activity}`}>{activity.category}</span>
          <h3 className="mt-2 break-words text-sm font-extrabold leading-snug text-[#203946]">{activity.title}</h3>
        </div>
        <button
          type="button"
          draggable
          onDragStart={(event) => onDragStart(event, activity)}
          onKeyDown={(event) => {
            if (event.altKey && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
              event.preventDefault()
              onKeyMove(activity, event.key === 'ArrowRight' ? 1 : -1)
            }
          }}
          className="cursor-grab select-none rounded-lg px-2 py-1 text-lg leading-none text-[#657a7c] hover:bg-[#eef4f1]"
          aria-label={`Move ${activity.title}. Use Alt and an arrow key to move between days.`}
          title="Drag to move or use Alt + arrow keys"
        >⠿</button>
      </div>
      {activity.notes && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5f7075]">{activity.notes}</p>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ec] pt-3">
        <div className="flex gap-3 text-xs font-semibold text-[#5e7076]">
          <span>{formatDuration(activity.duration)}</span>
          <span>{formatMoney(activity.cost, currency)}</span>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => onView(activity)} className="rounded-lg px-2 py-1 text-xs font-bold text-[#345b69] hover:bg-[#eef4f1]" aria-label={`View ${activity.title}`}>View</button>
          <button type="button" onClick={() => onEdit(activity)} className="rounded-lg px-2 py-1 text-xs font-bold text-[#345b69] hover:bg-[#eef4f1]" aria-label={`Edit ${activity.title}`}>Edit</button>
          <button type="button" onClick={() => onDelete(activity)} className="rounded-lg px-2 py-1 text-xs font-bold text-[#a14e3b] hover:bg-[#fbefec]" aria-label={`Delete ${activity.title}`}>Delete</button>
        </div>
      </div>
    </article>
  )
}

export default memo(ActivityCard)
