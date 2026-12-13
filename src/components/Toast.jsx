import { useEffect } from 'react'

const styles = {
  info: 'border-[#b9cbd0] bg-[#edf5f5] text-[#284c58]',
  success: 'border-[#b9d1bf] bg-[#edf6ee] text-[#315e43]',
  warning: 'border-[#e4c99f] bg-[#fff7e9] text-[#795322]',
  error: 'border-[#e1b9ae] bg-[#fff0ec] text-[#8e3e2d]',
}

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(onDismiss, 4200)
    return () => window.clearTimeout(timer)
  }, [toast, onDismiss])

  if (!toast) return null
  return (
    <div className="fixed bottom-5 right-5 z-[80] max-w-sm" role="status" aria-live="polite">
      <div className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl ${styles[toast.kind] || styles.info}`}>
        <p className="flex-1 text-sm font-semibold">{toast.message}</p>
        <button type="button" onClick={onDismiss} className="text-sm font-black" aria-label="Dismiss notification">×</button>
      </div>
    </div>
  )
}
