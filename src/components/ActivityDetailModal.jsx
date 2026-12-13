import { useEffect, useRef, useState } from 'react'
import { validateActivity } from '../utils/validators'

const emptyValues = {
  title: '',
  notes: '',
  duration: '60',
  cost: '0',
  category: 'Sightseeing',
  dayId: '',
}

export default function ActivityDetailModal({ activity, days, defaultDayId, readOnly = false, onSave, onEdit, onClose }) {
  const [values, setValues] = useState(() => activity
    ? { ...activity, duration: String(activity.duration), cost: String(activity.cost) }
    : { ...emptyValues, dayId: defaultDayId || days[0]?.id || '' })
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const closeRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (readOnly) closeRef.current?.focus()
    else titleRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, readOnly])

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validateActivity(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    onSave({ ...values, duration: Number(values.duration), cost: Number(values.cost) })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122b39]/60 p-4" role="presentation">
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="activity-dialog-title" className="surface max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[26px] border border-[#dce2dc] bg-[#fffefa] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#a94f36]">Activity details</p>
            <h2 id="activity-dialog-title" className="mt-1 text-xl font-extrabold text-[#203946]">{readOnly ? 'Activity details' : activity ? 'Edit activity' : 'Add an activity'}</h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm font-bold text-[#5c7077] hover:bg-[#edf2ed]" aria-label="Close activity details">✕</button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="activity-title" className="mb-1.5 block text-sm font-bold text-[#304a55]">Title</label>
            <input ref={titleRef} id="activity-title" disabled={readOnly} value={values.title} onChange={(event) => update('title', event.target.value)} className="w-full rounded-xl border border-[#d4ddd6] px-3.5 py-3 text-sm text-[#263d49]" aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'activity-title-error' : undefined} />
            {errors.title && <p id="activity-title-error" className="mt-1 text-xs font-semibold text-[#a14e3b]">{errors.title}</p>}
          </div>
          <div>
            <label htmlFor="activity-notes" className="mb-1.5 block text-sm font-bold text-[#304a55]">Notes / description</label>
            <textarea id="activity-notes" disabled={readOnly} rows="3" value={values.notes} onChange={(event) => update('notes', event.target.value)} className="w-full resize-y rounded-xl border border-[#d4ddd6] px-3.5 py-3 text-sm text-[#263d49]" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="activity-duration" className="mb-1.5 block text-sm font-bold text-[#304a55]">Duration (minutes)</label>
              <input id="activity-duration" disabled={readOnly} type="number" min="1" value={values.duration} onChange={(event) => update('duration', event.target.value)} className="w-full rounded-xl border border-[#d4ddd6] px-3.5 py-3 text-sm text-[#263d49]" aria-invalid={Boolean(errors.duration)} />
              {errors.duration && <p className="mt-1 text-xs font-semibold text-[#a14e3b]">{errors.duration}</p>}
            </div>
            <div>
              <label htmlFor="activity-cost" className="mb-1.5 block text-sm font-bold text-[#304a55]">Estimated cost (EGP)</label>
              <input id="activity-cost" disabled={readOnly} type="number" min="0" step="0.01" value={values.cost} onChange={(event) => update('cost', event.target.value)} className="w-full rounded-xl border border-[#d4ddd6] px-3.5 py-3 text-sm text-[#263d49]" aria-invalid={Boolean(errors.cost)} />
              {errors.cost && <p className="mt-1 text-xs font-semibold text-[#a14e3b]">{errors.cost}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="activity-category" className="mb-1.5 block text-sm font-bold text-[#304a55]">Category</label>
              <select id="activity-category" disabled={readOnly} value={values.category} onChange={(event) => update('category', event.target.value)} className="w-full rounded-xl border border-[#d4ddd6] bg-white px-3.5 py-3 text-sm text-[#263d49]">
                {['Transit', 'Food', 'Sightseeing', 'Hotel', 'Activity'].map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="activity-day" className="mb-1.5 block text-sm font-bold text-[#304a55]">Day</label>
              <select id="activity-day" disabled={readOnly} value={values.dayId} onChange={(event) => update('dayId', event.target.value)} className="w-full rounded-xl border border-[#d4ddd6] bg-white px-3.5 py-3 text-sm text-[#263d49]">
                {days.map((day) => <option key={day.id} value={day.id}>{day.title}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-[#e8ece7] pt-4">
            {readOnly ? (
              <>
                <button type="button" onClick={onClose} className="rounded-xl border border-[#d5dfd8] px-4 py-2.5 text-sm font-bold text-[#47616a]">Close</button>
                <button type="button" onClick={onEdit} className="rounded-xl bg-[#193746] px-5 py-2.5 text-sm font-bold text-white">Edit activity</button>
              </>
            ) : (
              <>
                <button type="button" onClick={onClose} className="rounded-xl border border-[#d5dfd8] px-4 py-2.5 text-sm font-bold text-[#47616a]">Cancel</button>
                <button type="submit" className="rounded-xl bg-[#a94f36] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ad543b]">Save activity</button>
              </>
            )}
          </div>
        </form>
      </section>
    </div>
  )
}
