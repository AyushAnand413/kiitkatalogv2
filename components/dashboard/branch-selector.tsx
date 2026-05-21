import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ISchoolMeta, IBranchMeta } from '@/lib/mock/schools'

// ── BranchSelector ────────────────────────────────────────────────────────────
// Screen 2 of the dashboard flow — pick a branch within the selected school.
// The branch list is derived from the Semester collection (GET /api/semesters),
// not hardcoded — only branches that actually have semester documents appear.

interface BranchSelectorProps {
  school:   ISchoolMeta
  branches: IBranchMeta[]
  onSelect: (branch: string) => void  // passes Semester.branch value e.g. 'CSE'
  onBack:   () => void
}

export function BranchSelector({ school, branches, onSelect, onBack }: BranchSelectorProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">

      {/* Back + heading */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className={cn(
            'mb-4 flex items-center gap-1.5 text-xs font-medium text-muted-foreground',
            'transition-colors duration-75 hover:text-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md'
          )}
        >
          <ArrowLeft className="size-3.5" />
          All schools
        </button>

        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {school.shortName}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {school.displayName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select your branch to see semester-wise papers.
        </p>
      </div>

      {/* Branch cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((branch) => (
          <button
            key={branch.branch}
            onClick={() => onSelect(branch.branch)}
            className={cn(
              'group flex flex-col gap-2 rounded-lg border border-border bg-card p-5 text-left',
              'transition-colors duration-75',
              'hover:border-[#c3dfc9] hover:bg-accent',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
          >
            <div className="flex items-center justify-between">
              <span className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                {branch.branch}
              </span>
              <span className="text-[10px] text-muted-foreground">{branch.duration}</span>
            </div>
            <h3 className="text-sm font-semibold leading-snug text-foreground">
              {branch.displayName}
            </h3>
          </button>
        ))}
      </div>
    </div>
  )
}
