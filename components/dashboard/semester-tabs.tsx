import { cn } from '@/lib/utils'
import type { ISemesterDoc } from '@/lib/types/semesters'

// ── SemesterTabs ──────────────────────────────────────────────────────────────
// Horizontal chip row for selecting the active semester.
// Receives the semester list already filtered+sorted for the selected
// school+branch (from getSemestersForBranch). Active key is the semester _id
// (the MongoDB ObjectId) — not the semester_number — so the parent can pass
// the correct ID straight to GET /api/semesters/:semesterId/subjects.

interface SemesterTabsProps {
  semesters: ISemesterDoc[]
  activeId:  string             // semester._id of the currently selected tab
  onChange:  (id: string) => void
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
            key={sem._id}
            onClick={() => onChange(sem._id)}
            className={cn(
              'flex h-9 min-w-[52px] items-center justify-center rounded-md px-3 text-sm font-medium',
              'transition-colors duration-75',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              activeId === sem._id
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
