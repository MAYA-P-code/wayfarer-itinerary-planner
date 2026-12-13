import { useEffect, useState } from 'react'
import { formatMoney } from '../utils/helpers'

export default function Toolbar({
  trip,
  totals,
  currency,
  query,
  category,
  onQueryChange,
  onCategoryChange,
  onBudgetSave,
  onAddActivity,
  onAddDay,
  onSeed,
}) {
  const [budgetDraft, setBudgetDraft] = useState(String(trip.budget))
  useEffect(() => setBudgetDraft(String(trip.budget)), [trip.budget])

  function saveBudget(event) {
    event.preventDefault()
    onBudgetSave(Number(budgetDraft))
  }

  return (
    <section className="surface rounded-[26px] border border-[#dce2dc] bg-[#fffefa] p-5 shadow-[0_8px_30px_rgba(30,48,58,0.045)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#a94f36]">Trip overview</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#203946]">Plan the days, not the stress.</h1>
          <p className="mt-1 text-sm text-[#5f7075]">Your itinerary stays on this device, even when the connection drops.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onAddDay} className="rounded-xl border border-[#cbd8d0] bg-white px-4 py-2.5 text-sm font-bold text-[#315647] hover:bg-[#f0f5f0]">+ Add day</button>
          <button type="button" onClick={onAddActivity} className="rounded-xl bg-[#a94f36] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#ad543b]">+ New activity</button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="subtle-bg rounded-2xl bg-[#f1f4ef] p-4">
          <p className="text-xs font-semibold text-[#5f7075]">Estimated spend</p>
          <p className="mt-1 text-xl font-extrabold text-[#203946]">{formatMoney(totals.cost, currency)}</p>
          <p className="mt-1 text-xs text-[#5f7075]">Across {totals.count} activities</p>
        </div>
        <div className="subtle-bg rounded-2xl bg-[#f1f4ef] p-4">
          <p className="text-xs font-semibold text-[#5f7075]">Trip budget</p>
          <p className="mt-1 text-xl font-extrabold text-[#203946]">{formatMoney(trip.budget, currency)}</p>
          <p role="status" aria-live="polite" className={`mt-1 text-xs font-semibold ${totals.cost > trip.budget ? 'text-[#ad4f37]' : 'text-[#426f55]'}`}>
            {totals.cost > trip.budget ? `${formatMoney(totals.cost - trip.budget, currency)} over budget` : `${formatMoney(trip.budget - totals.cost, currency)} remaining`}
          </p>
        </div>
        <form onSubmit={saveBudget} className="rounded-2xl border border-[#e0e5df] bg-white p-4">
          <label htmlFor="trip-budget" className="text-xs font-semibold text-[#5f7075]">Change budget (EGP)</label>
          <div className="mt-2 flex gap-2">
            <input id="trip-budget" type="number" min="0" value={budgetDraft} onChange={(event) => setBudgetDraft(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-[#d4ddd6] px-3 py-2 text-sm text-[#263d49]" />
            <button type="submit" className="rounded-lg bg-[#193746] px-3 py-2 text-xs font-bold text-white">Save</button>
          </div>
        </form>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#e8ece7] pt-4">
        <div className="min-w-[220px] flex-1">
          <label className="sr-only" htmlFor="activity-search">Search activities</label>
          <input id="activity-search" type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search places, notes or activities…" className="w-full rounded-xl border border-[#d4ddd6] bg-white px-4 py-2.5 text-sm text-[#263d49] placeholder:text-[#879398]" />
        </div>
        <label className="sr-only" htmlFor="category-filter">Filter by category</label>
        <select id="category-filter" value={category} onChange={(event) => onCategoryChange(event.target.value)} className="rounded-xl border border-[#d4ddd6] bg-white px-3 py-2.5 text-sm text-[#263d49]">
          <option value="">All categories</option>
          {['Transit', 'Food', 'Sightseeing', 'Hotel', 'Activity'].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="button" onClick={onSeed} className="rounded-xl border border-dashed border-[#b8c8bd] px-3 py-2.5 text-xs font-bold text-[#476b58] hover:bg-[#f1f6f1]">Load 520 demo cards</button>
      </div>
    </section>
  )
}
