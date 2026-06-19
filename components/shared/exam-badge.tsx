import { cn } from '@/lib/utils'
import { EXAM_TYPES, EXAM_TYPE_LABELS, type ExamType } from '@/lib/utils'

// ── ExamBadge ─────────────────────────────────────────────────────────────────
// Shared badge used in dashboard subject cards, PYQ table rows, and the
// solution panel header. Colour-coded by exam type per DESIGN.md.
// Keys match DB exam_type values: midsem | endsem | supplementary | quiz

const EXAM_BADGE_STYLES: Record<ExamType, string> = {
  midsem:        'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
  'makeup-midsem': 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
  endsem:        'bg-accent text-accent-foreground border-[var(--accent-border)] dark:bg-primary-muted dark:text-primary dark:border-primary/30',
  supplementary: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-500 dark:border-amber-900',
  quiz:          'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
  other:         'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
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
      {EXAM_TYPE_LABELS[type]}
    </span>
  )
}
