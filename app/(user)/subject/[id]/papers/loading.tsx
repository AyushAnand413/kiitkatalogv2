import { Skeleton } from '@/components/shared/skeleton'

// ── PapersLoading ─────────────────────────────────────────────────────────────
// Shown while the papers page fetches GET /api/subjects/:id/papers.
// Mirrors: header row → filter chips → 2 year groups with paper cards.

export default function PapersLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">

      {/* ── Header row ─────────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-64" />
        </div>
      </div>

      {/* ── Filter chips ───────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5">
        {[28, 28, 28, 32].map((w, i) => (
          <Skeleton key={i} className="h-7 rounded-md" style={{ width: `${w * 4}px` }} />
        ))}
      </div>

      {/* ── Year groups ────────────────────────────────────────────────────── */}
      <div className="space-y-8">
        {[2, 3].map((cardCount, gi) => (
          <div key={gi}>
            {/* Year heading */}
            <div className="mb-3 flex items-center gap-3">
              <Skeleton className="h-4 w-10" />
              <div className="h-px flex-1 bg-border" />
              <Skeleton className="h-3 w-14" />
            </div>

            {/* Paper cards */}
            <div className="space-y-2.5">
              {Array.from({ length: cardCount }).map((_, i) => (
                <div key={i} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      {/* Badges row */}
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-10" />
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                      {/* File name */}
                      <Skeleton className="h-3.5 w-64" />
                      {/* Meta row */}
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    {/* Action buttons */}
                    <div className="flex shrink-0 items-center gap-2">
                      <Skeleton className="h-7 w-24 rounded-md" />
                      <Skeleton className="h-7 w-20 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
