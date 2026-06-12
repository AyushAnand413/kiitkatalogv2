import { Skeleton } from '@/components/shared/skeleton'

// ── AnalyticsLoading ──────────────────────────────────────────────────────────
// Shown while the analytics page computes from question data.
// Mirrors: coverage line → focus areas (5 topic bars) → divider → exam pattern grid.

export default function AnalyticsLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8">

      {/* ── Coverage line ──────────────────────────────────────────────────── */}
      <Skeleton className="mb-10 h-4 w-72" />

      {/* ── Section 1: Focus areas ─────────────────────────────────────────── */}
      <section className="mb-10">
        {/* Section heading */}
        <div className="mb-5 flex items-baseline justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="mb-5 h-3 w-56" />

        {/* 5 topic bars */}
        <div className="space-y-4">
          {[90, 72, 60, 48, 36].map((pct, i) => (
            <div key={i}>
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Skeleton className="h-3 w-4 shrink-0" />
                  <Skeleton className="h-3.5" style={{ width: `${pct * 0.5 + 60}px` }} />
                  <Skeleton className="h-4 w-10 shrink-0" />
                </div>
                <Skeleton className="h-3 w-6 shrink-0" />
              </div>
              <div className="ml-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <Skeleton className="h-full rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        <Skeleton className="ml-6 mt-3 h-3 w-40" />
      </section>

      {/* ── Divider ────────────────────────────────────────────────────────── */}
      <div className="mb-10 h-px w-full bg-border" />

      {/* ── Section 2: Exam pattern ────────────────────────────────────────── */}
      <section className="mb-10">
        <Skeleton className="mb-1 h-4 w-28" />
        <Skeleton className="mb-5 h-3 w-64" />

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">

          {/* Exam type split */}
          <div>
            <Skeleton className="mb-3 h-3 w-20" />
            {/* Proportional bar */}
            <div className="mb-4 flex h-2.5 w-full overflow-hidden rounded-full gap-0.5">
              <Skeleton className="h-full rounded-l-full" style={{ width: '45%' }} />
              <Skeleton className="h-full" style={{ width: '35%' }} />
              <Skeleton className="h-full rounded-r-full" style={{ width: '20%' }} />
            </div>
            {/* Breakdown rows */}
            <div className="space-y-2.5">
              {[3].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-2 rounded-sm" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-1 w-24 rounded-full" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-6" />
                  </div>
                </div>
              ))}
              {[3].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-2 rounded-sm" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-1 w-16 rounded-full" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-6" />
                  </div>
                </div>
              ))}
              {[3].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-2 rounded-sm" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-1 w-10 rounded-full" />
                    <Skeleton className="h-3 w-8" />
                    <Skeleton className="h-3 w-6" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Marks distribution */}
          <div>
            <Skeleton className="mb-3 h-3 w-28" />
            <div className="space-y-2">
              {[70, 100, 50, 85, 40].map((pct, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-3 w-6 shrink-0" />
                  <div className="flex-1 overflow-hidden rounded-sm bg-muted" style={{ height: '20px' }}>
                    <Skeleton className="h-full rounded-sm" style={{ width: `${pct}%` }} />
                  </div>
                  <Skeleton className="h-3 w-4 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Divider ────────────────────────────────────────────────────────── */}
      <div className="mb-10 h-px w-full bg-border" />

      {/* ── Section 3: Year-by-year ────────────────────────────────────────── */}
      <section>
        <Skeleton className="mb-1 h-4 w-32" />
        <Skeleton className="mb-5 h-3 w-52" />
        <div className="space-y-2">
          {[4, 6, 5, 5, 4].map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-3 w-10 shrink-0" />
              <Skeleton className="h-5 flex-1 rounded-sm" />
              <Skeleton className="h-3 w-8 shrink-0" />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
