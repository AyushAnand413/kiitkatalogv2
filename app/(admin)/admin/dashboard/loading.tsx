import { Skeleton } from '@/components/shared/skeleton'

// ── AdminDashboardLoading ─────────────────────────────────────────────────────
// Shown while the admin dashboard fetches real data.
// Mirrors: top bar → stat cards → contribution queue cards.

export default function AdminDashboardLoading() {
  return (
    <div className="min-h-full bg-background">

      {/* Top bar */}
      <div className="border-b border-border px-6 py-4">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="mt-1 h-3 w-16" />
      </div>

      <div className="space-y-8 px-6 py-6">

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="size-7 rounded-md" />
              </div>
              <Skeleton className="mb-1 h-7 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>

        {/* Contribution queue */}
        <div>
          <Skeleton className="mb-1 h-4 w-36" />
          <Skeleton className="mb-4 h-3 w-28" />
          <div className="mb-4 flex gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-20" />
            ))}
          </div>
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <Skeleton className="h-4 w-10" />
                      <Skeleton className="h-4 w-10" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-3.5 w-64" />
                    <Skeleton className="h-3 w-80" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-7 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
