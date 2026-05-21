import { Skeleton } from '@/components/shared/skeleton'

// ── PracticeLoading ───────────────────────────────────────────────────────────
// Shown while the practice page loads questions.
// Mirrors the setup screen: heading → topic selector → time + count presets → start button.

export default function PracticeLoading() {
  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-8">

      {/* ── Page heading ───────────────────────────────────────────────────── */}
      <div className="mb-8 space-y-1.5">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-3.5 w-72" />
      </div>

      {/* ── Topic selector ─────────────────────────────────────────────────── */}
      <div className="mb-6">
        <Skeleton className="mb-3 h-3.5 w-20" />
        <div className="flex flex-wrap gap-2">
          {[60, 80, 52, 96, 72, 64, 88, 56].map((w, i) => (
            <Skeleton key={i} className="h-7 rounded-md" style={{ width: `${w}px` }} />
          ))}
        </div>
      </div>

      {/* ── Time limit presets ─────────────────────────────────────────────── */}
      <div className="mb-6">
        <Skeleton className="mb-3 h-3.5 w-24" />
        <div className="flex flex-wrap gap-2">
          {[5, 5, 5, 5, 5].map((_, i) => (
            <Skeleton key={i} className="h-9 w-16 rounded-md" />
          ))}
        </div>
      </div>

      {/* ── Question count presets ─────────────────────────────────────────── */}
      <div className="mb-8">
        <Skeleton className="mb-3 h-3.5 w-32" />
        <div className="flex flex-wrap gap-2">
          {[4, 4, 4, 4].map((_, i) => (
            <Skeleton key={i} className="h-9 w-14 rounded-md" />
          ))}
        </div>
      </div>

      {/* ── Summary line + start button ────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-40 rounded-md" />
        <Skeleton className="h-3.5 w-48" />
      </div>
    </div>
  )
}
