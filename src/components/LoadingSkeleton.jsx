export default function LoadingSkeleton() {
  return (
    <main className="mx-auto max-w-[1500px] animate-pulse px-5 py-8 md:px-8" aria-label="Loading trip planner">
      <div className="mb-5 h-48 rounded-[26px] bg-[#e5e9e2]" />
      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="h-[430px] rounded-[24px] bg-[#e5e9e2]" />)}
      </div>
      <p className="sr-only" role="status">Loading saved itinerary…</p>
    </main>
  )
}
