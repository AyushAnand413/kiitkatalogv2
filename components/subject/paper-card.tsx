import Link from 'next/link'
import { Download, ArrowRight, Clock, CheckCircle2, AlertCircle, Loader2, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { IPaperRecord, ParseStatus } from '@/lib/types/papers'

// ── PaperCard ─────────────────────────────────────────────────────────────────
// Displays one uploaded question paper with its parse status, question count,
// and links to either browse extracted questions or download the original PDF.

// ── Parse status config ───────────────────────────────────────────────────────

const STATUS: Record<ParseStatus, {
  icon:  React.ComponentType<{ className?: string }>
  label: string
  class: string
}> = {
  done:       { icon: CheckCircle2, label: 'Questions extracted', class: 'text-primary'            },
  processing: { icon: Loader2,      label: 'Processing…',         class: 'text-amber-600 dark:text-amber-400' },
  pending:    { icon: Clock,        label: 'Queued',              class: 'text-muted-foreground'   },
  failed:     { icon: AlertCircle,  label: 'Extraction failed',   class: 'text-destructive'        },
  needs_review: { icon: AlertCircle, label: 'Needs review',        class: 'text-amber-600 dark:text-amber-400' },
}

// ── Component ─────────────────────────────────────────────────────────────────

interface PaperCardProps {
  paper:     IPaperRecord
  subjectId: string
}

export function PaperCard({ paper, subjectId }: PaperCardProps) {
  const status    = STATUS[paper.parseStatus]
  const StatusIcon = status.icon
  const isDone    = paper.parseStatus === 'done'

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-4">

      {/* ── File icon ────────────────────────────────────────────────────── */}
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
        <FileText className="size-5 text-muted-foreground" />
      </div>

      {/* ── Main info ────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-1.5 min-w-0">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <ExamBadge type={paper.examType} />
          <span className="font-mono text-xs font-medium text-muted-foreground">
            {paper.year}
          </span>
          <span className="text-muted-foreground/40">·</span>
          <span className="text-xs text-muted-foreground">
            {paper.fileSizeMb} MB
          </span>
        </div>

        {/* File name */}
        <p className="truncate font-mono text-xs font-medium text-foreground">
          {paper.displayName}
        </p>

        {/* Parse status + question count */}
        <div className="flex items-center gap-1.5">
          <StatusIcon className={cn(
            'size-3 shrink-0',
            status.class,
            paper.parseStatus === 'processing' && 'animate-spin'
          )} />
          <span className={cn('text-[11px] font-medium', status.class)}>
            {status.label}
          </span>
          {isDone && paper.questionCount > 0 && (
            <span className="text-[11px] text-muted-foreground">
              — {paper.questionCount} questions
            </span>
          )}
        </div>
      </div>

      {/* ── Actions ──────────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Browse questions link */}
        {isDone && paper.questionCount > 0 && (
          <Link
            href={`/subject/${subjectId}`}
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

        {/* Download PDF — secondary */}
        <a
          href={paper.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5',
            'text-xs font-medium text-muted-foreground',
            'transition-colors duration-75 hover:bg-muted hover:text-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
          )}
        >
          <Download className="size-3" />
          Download
        </a>

        {/* View Paper — primary */}
        <Link
          href={`/subject/${subjectId}/papers/${paper.id}`}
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
