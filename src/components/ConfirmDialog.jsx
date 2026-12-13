import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') onCancel()
      if (event.key !== 'Tab') return
      const buttons = dialogRef.current?.querySelectorAll('button:not([disabled])')
      if (!buttons?.length) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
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
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-[#122b39]/55 p-4" role="presentation">
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="surface w-full max-w-md rounded-[24px] border border-[#dce2dc] bg-[#fffefa] p-6 shadow-2xl">
        <h2 id="confirm-title" className="text-lg font-extrabold text-[#203946]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5f7075]">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={onCancel} className="rounded-xl border border-[#d5dfd8] px-4 py-2.5 text-sm font-bold text-[#47616a]">Cancel</button>
          <button type="button" onClick={onConfirm} className="rounded-xl bg-[#a94e3b] px-4 py-2.5 text-sm font-bold text-white">{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
