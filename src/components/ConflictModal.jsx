import { useEffect, useRef } from 'react'

const fields = [
  ['title', 'Title'],
  ['notes', 'Notes'],
  ['duration', 'Duration'],
  ['cost', 'Estimated cost'],
  ['budget', 'Trip budget'],
  ['category', 'Category'],
  ['dayId', 'Assigned day'],
]

function printable(value) {
  if (value === undefined || value === null || value === '') return '—'
  return String(value)
}

export default function ConflictModal({ conflict, onResolve }) {
  const dialogRef = useRef(null)
  const keepRef = useRef(null)
  const local = conflict.localDraft || {}
  const server = conflict.serverVersion || {}
  const localFields = local.changes ? { ...local, ...local.changes } : local

  useEffect(() => {
    keepRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') onResolve('dismiss')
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
  }, [onResolve])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#122b39]/65 p-4" role="presentation">
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="conflict-title" className="surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[26px] border border-[#dce2dc] bg-[#fffefa] p-6 shadow-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#a94f36]">Sync conflict</p>
        <h2 id="conflict-title" className="mt-1 text-xl font-extrabold text-[#203946]">Two versions need a decision</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5f7075]">The mock server returned HTTP 409 because its version does not match this device. Compare the fields and choose which version to keep.</p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e0e5df]">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-[#f0f4ef] text-xs uppercase tracking-wide text-[#536a70]">
              <tr><th className="px-3 py-3">Field</th><th className="px-3 py-3">This device</th><th className="px-3 py-3">Server</th></tr>
            </thead>
            <tbody>
              {fields.map(([key, label]) => {
                const different = printable(localFields[key]) !== printable(server[key])
                return <tr key={key} className="border-t border-[#edf0ec]">
                  <th scope="row" className="px-3 py-3 font-bold text-[#405b64]">{label}</th>
                  <td className={`px-3 py-3 ${different ? 'bg-[#fff5ec] font-semibold text-[#8f4a31]' : 'text-[#52666e]'}`}>{printable(localFields[key])}</td>
                  <td className={`px-3 py-3 ${different ? 'bg-[#edf5ef] font-semibold text-[#315e43]' : 'text-[#52666e]'}`}>{printable(server[key])}</td>
                </tr>
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => onResolve('server')} className="rounded-xl border border-[#cbd8d0] px-4 py-2.5 text-sm font-bold text-[#365c48]">Use Server Version</button>
          <button ref={keepRef} type="button" onClick={() => onResolve('local')} className="rounded-xl bg-[#193746] px-4 py-2.5 text-sm font-bold text-white">Keep My Version</button>
        </div>
      </section>
    </div>
  )
}
