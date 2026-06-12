import { Skeleton } from '@/components/shared/skeleton'

// ── ChatLoading ───────────────────────────────────────────────────────────────
// Shown while the chat page initialises.
// Mirrors the empty state: centred icon + heading + 4 suggested question cards.
// The input bar at the bottom is part of the page — shown as a skeleton too.

export default function ChatLoading() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">

      {/* ── Messages area — empty state skeleton ───────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
          <div className="flex flex-col items-center py-12">

            {/* AI avatar */}
            <Skeleton className="mb-4 size-12 rounded-xl" />

            {/* Heading + sub */}
            <Skeleton className="mb-2 h-5 w-56" />
            <Skeleton className="mb-1.5 h-3.5 w-72" />
            <Skeleton className="mb-8 h-3.5 w-64" />

            {/* Suggested question cards */}
            <div className="flex w-full max-w-lg flex-col gap-2">
              {[80, 68, 76, 60].map((pct, i) => (
                <div key={i} className="rounded-lg border border-border bg-card px-4 py-3">
                  <Skeleton className="h-4" style={{ width: `${pct}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Input bar skeleton ──────────────────────────────────────────────── */}
      <div className="border-t border-border bg-background px-4 py-3 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-2 flex items-center gap-1.5">
            <Skeleton className="size-1.5 rounded-full" />
            <Skeleton className="h-3 w-40" />
          </div>
          <div className="flex items-end gap-2 rounded-lg border border-border bg-background px-4 py-3">
            <Skeleton className="h-5 flex-1" />
            <Skeleton className="mb-0.5 size-8 rounded-md" />
          </div>
          <Skeleton className="mx-auto mt-2 h-3 w-64" />
        </div>
      </div>
    </div>
  )
}
