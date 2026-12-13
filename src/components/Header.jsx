import { setNetworkMode } from '../services/api'
import { formatMoney } from '../utils/helpers'

export default function Header({
  trip,
  totals,
  sync,
  theme,
  currency,
  onThemeChange,
  onCurrencyChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) {
  const statusText = sync.conflict
    ? 'Needs attention'
    : !sync.online
      ? 'Offline · saved here'
      : sync.status === 'syncing'
        ? 'Syncing changes'
        : sync.queue.length
          ? 'Changes waiting'
          : 'All changes saved'

  return (
    <header className="border-b border-[#d9ded9] bg-[#fffefa] px-5 py-4 shadow-[0_2px_12px_rgba(30,48,58,0.04)] md:px-8">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#193746] text-xl font-black text-[#f8d8a8]" aria-hidden="true">W</div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-[#193746]">wayfarer</p>
            <p className="text-xs font-medium tracking-wide text-[#64737a]">A little more room to roam</p>
          </div>
        </div>

        <div className="min-w-[230px] flex-1 text-center md:text-left">
          <p className="text-sm font-bold text-[#263d49]">{trip.name}</p>
          <p className="text-xs text-[#5f7075]">{trip.destination}</p>
          <p className="mt-1 text-[11px] font-semibold text-[#5f7075]">{formatMoney(totals.cost, currency)} spent · {formatMoney(trip.budget, currency)} budget</p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="mr-1 flex items-center gap-2 rounded-full bg-[#eef3ef] px-3 py-2 text-xs font-semibold text-[#315647]" role="status" aria-live="polite">
            <span className={`h-2 w-2 rounded-full ${sync.conflict ? 'bg-[#c45c40]' : sync.online ? 'bg-[#4f936f]' : 'bg-[#c58c38]'}`} />
            {statusText}
          </div>
          <button type="button" onClick={onUndo} disabled={!canUndo} className="rounded-xl border border-[#d7dfda] px-3 py-2 text-xs font-bold text-[#34515c] hover:bg-[#f0f4f1]" aria-label="Undo last change" title="Ctrl or Command + Z">Undo</button>
          <button type="button" onClick={onRedo} disabled={!canRedo} className="rounded-xl border border-[#d7dfda] px-3 py-2 text-xs font-bold text-[#34515c] hover:bg-[#f0f4f1]" aria-label="Redo last change" title="Ctrl or Command + Y">Redo</button>
          <select aria-label="Display currency" value={currency} onChange={(event) => onCurrencyChange(event.target.value)} className="rounded-xl border border-[#d7dfda] bg-white px-2.5 py-2 text-xs font-semibold text-[#34515c]">
            <option value="L.E.">L.E.</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
          <button type="button" onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')} className="rounded-xl border border-[#d7dfda] px-3 py-2 text-xs font-bold text-[#34515c] hover:bg-[#f0f4f1]" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <label className="sr-only" htmlFor="network-mode">Mock network response</label>
          <select id="network-mode" defaultValue="normal" onChange={(event) => setNetworkMode(event.target.value)} className="max-w-[145px] rounded-xl border border-[#d7dfda] bg-white px-2.5 py-2 text-xs font-semibold text-[#34515c]">
            <option value="normal">Network: normal</option>
            <option value="500">Simulate HTTP 500</option>
            <option value="409">Simulate HTTP 409</option>
          </select>
        </div>
      </div>
    </header>
  )
}
