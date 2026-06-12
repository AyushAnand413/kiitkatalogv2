import { Skeleton } from '@/components/shared/skeleton'

// ── SubjectLoading ────────────────────────────────────────────────────────────
// Shown while the subject layout (header + tab bar) and any sub-page load.
// Mirrors the real layout: breadcrumb → heading → stats → tabs → table rows.

export default function SubjectLoading() {
  return (
    <div className="flex min-h-screen flex-col">

      {/* Subject header */}
      <div className="border-b border-border bg-background px-4 py-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-3 h-3 w-32" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-6 w-72" />
            </div>
            <div className="flex gap-6">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-20" />
            ))}
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="border-b border-border px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-6 w-px" />
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-px" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-12" />
          ))}
          <Skeleton className="ml-auto h-4 w-28" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="flex-1">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {['w-2.5', 'w-full', 'w-36', 'w-14', 'w-16', 'w-12', 'w-16'].map((w, i) => (
                <th key={i} className="px-4 py-2.5">
                  <Skeleton className={`h-3 ${w}`} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 10 }).map((_, i) => (
              <tr key={i} className="h-[44px]">
                <td className="px-4 py-3"><Skeleton className="h-3 w-4" /></td>
                <td className="px-4 py-3">
                  <Skeleton className="mb-1.5 h-3.5 w-full max-w-md" />
                  <Skeleton className="h-3 w-48" />
                </td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <div className="flex gap-1">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </td>
                <td className="px-3 py-3 text-center"><Skeleton className="mx-auto h-3 w-10" /></td>
                <td className="px-3 py-3 text-center"><Skeleton className="mx-auto h-4 w-10" /></td>
                <td className="px-3 py-3 text-center"><Skeleton className="mx-auto h-3 w-6" /></td>
                <td className="px-3 py-3 text-center"><Skeleton className="mx-auto h-3 w-8" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
