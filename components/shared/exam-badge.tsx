import { cn } from '@/lib/utils'
import type { ExamType } from '@/lib/mock/subjects'

// ── ExamBadge ─────────────────────────────────────────────────────────────────
// Shared badge used in dashboard subject cards, PYQ table rows, and the
// solution panel header. Colour-coded by exam type per DESIGN.md.

const EXAM_BADGE_STYLES: Record<ExamType, string> = {
  MID:    'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
  END:    'bg-accent text-accent-foreground border-[#c3dfc9]',
  SUPPLE: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-500 dark:border-amber-900',
}

interface ExamBadgeProps {
  type: ExamType
  className?: string
}

export function ExamBadge({ type, className }: ExamBadgeProps) {
  return (
    <span
      className={cn(
        'rounded border px-1.5 py-px text-[10px] font-medium leading-none',
        EXAM_BADGE_STYLES[type],
        className
      )}
    >
      {type}
    </span>
  )
}
