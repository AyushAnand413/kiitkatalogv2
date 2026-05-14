import { cn } from '@/lib/utils'
import type { ISemesterMeta } from '@/lib/mock/semesters'

// ── SemesterTabs ──────────────────────────────────────────────────────────────
// Horizontal chip row for selecting the active semester (S1–S8).
// Active chip: green primary fill. Inactive: zinc-100 with hover.

interface SemesterTabsProps {
  semesters: ISemesterMeta[]
  activeId: number
  onChange: (id: number) => void
}

export function SemesterTabs({ semesters, activeId, onChange }: SemesterTabsProps) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Semester
      </p>
      <div className="flex flex-wrap gap-2">
        {semesters.map((sem) => (
          <button
            key={sem.id}
            onClick={() => onChange(sem.id)}
            className={cn(
              'flex h-9 min-w-[52px] items-center justify-center rounded-md px-3 text-sm font-medium',
              'transition-colors duration-75',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              activeId === sem.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            {sem.label}
          </button>
        ))}
      </div>
    </div>
  )
}
