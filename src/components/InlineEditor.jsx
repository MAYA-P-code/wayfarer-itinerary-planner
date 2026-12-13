import { useEffect, useRef, useState } from 'react'

export default function InlineEditor({ value, onSave, onCancel }) {
  const [draft, setDraft] = useState(value)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (draft.trim()) onSave(draft.trim()) }} className="flex min-w-0 gap-1">
      <label className="sr-only" htmlFor="day-title-edit">Day title</label>
      <input ref={inputRef} id="day-title-edit" value={draft} onChange={(event) => setDraft(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-[#bdcfc4] px-2 py-1 text-sm font-bold text-[#203946]" />
      <button type="submit" className="rounded-lg bg-[#193746] px-2 py-1 text-xs font-bold text-white">Save</button>
      <button type="button" onClick={onCancel} className="rounded-lg px-2 py-1 text-xs font-bold text-[#536971]">Cancel</button>
    </form>
  )
}
