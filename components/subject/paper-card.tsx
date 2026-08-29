import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { IPaperRecord } from '@/lib/types/papers'

// ── PaperCard ─────────────────────────────────────────────────────────────────
// Displays one uploaded question paper with its question count,
// and links to either browse extracted questions or view the original PDF.

// ── Component ─────────────────────────────────────────────────────────────────

interface PaperCardProps {
  paper:     IPaperRecord
  subjectId: string
}

export function PaperCard({ paper, subjectId }: PaperCardProps) {
  const isDone = paper.parseStatus === 'done'

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-4">

      {/* ── Main info ────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-1.5 min-w-0">
        {/* Header row: Exam type and year (Prominent) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <ExamBadge type={paper.examType} className="px-2 py-0.5 text-[11px] uppercase tracking-wider" />
          <span className="font-mono text-sm font-bold text-foreground">
            {paper.year}
          </span>
        </div>

        {/* File name */}
        <p className="truncate font-mono text-xs font-medium text-foreground">
          {paper.displayName}
        </p>

        {/* Question count */}
        {isDone && paper.questionCount > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">
              {paper.questionCount} questions
            </span>
          </div>
        )}
      </div>

      {/* ── Actions ──────────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Browse questions link */}
        {isDone && paper.questionCount > 0 && (
          <Link
            href={`/subject/${subjectId}`}
            prefetch={false} //prevent pre-loading of dest page 
            className={cn(
              'flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5',
              'text-xs font-medium text-muted-foreground',
              'transition-colors duration-75 hover:bg-muted hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            )}
            title="Browse extracted questions for this paper"
          >
            Browse questions
            <ArrowRight className="size-3" />
          </Link>
        )}

        {/* View Paper — primary */}
        <Link
          href={`/subject/${subjectId}/papers/${paper.id}`}
          prefetch={false}
          className={cn(
            'flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5',
            'text-xs font-medium text-primary-foreground',
            'transition-colors duration-75 hover:bg-[oklch(0.422_0.11_143)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
          )}
        >
          View paper
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  )
}
