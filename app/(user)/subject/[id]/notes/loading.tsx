import { Skeleton } from '@/components/shared/skeleton'

// ── NotesLoading ──────────────────────────────────────────────────────────────
// Shown while the notes page fetches GET /api/subjects/:id/materials.
// Mirrors: header row → filter chips → 6 note cards in a grid.

export default function NotesLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">

      {/* ── Header row ─────────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-3.5 w-56" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-7 w-24" />
        </div>
      </div>

      {/* ── Filter chips ───────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5">
        {[32, 28, 28, 36].map((w, i) => (
          <Skeleton key={i} className={`h-7 w-${w}`} style={{ width: `${w * 4}px` }} />
        ))}
      </div>

      {/* ── Note card grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
            {/* Type badge + upvotes row */}
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-4 w-10" />
            </div>
            {/* Title */}
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            {/* Description */}
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            {/* Tags */}
            <div className="flex gap-1.5">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-12" />
            </div>
            {/* Footer row */}
            <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-7 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
