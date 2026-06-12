import { Skeleton } from '@/components/shared/skeleton'

// ── DashboardSkeleton ─────────────────────────────────────────────────────────
// Shown automatically by Next.js while the dashboard page loads.
// Mirrors the real layout: stats bar → semester chips → subject card grid.

export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen flex-col">

      {/* Stats bar */}
      <div className="border-b border-border bg-muted/30">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-4 py-2.5 sm:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-20" />
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">

        {/* Page heading */}
        <div className="mb-6 space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-80" />
        </div>

        {/* Semester chip row */}
        <div className="mb-6">
          <Skeleton className="mb-3 h-3 w-20" />
          <div className="flex gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-14" />
            ))}
          </div>
        </div>

        {/* Semester summary row */}
        <div className="mb-5 flex items-center gap-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>

        {/* Subject card grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3 rounded-lg border border-border p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-1">
                <Skeleton className="h-4 w-10" />
                <Skeleton className="h-4 w-10" />
              </div>
              <div className="mt-auto flex items-center justify-between pt-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
