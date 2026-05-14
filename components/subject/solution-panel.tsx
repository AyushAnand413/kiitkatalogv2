import { X, ThumbsUp, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import { Separator } from '@/components/ui/separator'
import type { IQuestion, ISolution } from '@/lib/mock/questions'

// ── SolutionPanel ─────────────────────────────────────────────────────────────
// Side panel that slides in when a PYQ row is selected.
// Renders the AI/manual solution as formatted markdown-lite prose.
// On desktop: 42% width alongside the table. On mobile: full-screen.

interface SolutionPanelProps {
  question: IQuestion
  solution: ISolution
  upvoted: boolean
  onUpvote: () => void
  onClose: () => void
}

// ── Minimal markdown-lite renderer ───────────────────────────────────────────
// Not a full Markdown parser — handles the subset used in our solution strings.

function MarkdownLine({ line, index }: { line: string; index: number }) {
  if (line.startsWith('### '))
    return <h3 key={index} className="mb-1 mt-4 text-sm font-semibold text-foreground">{line.slice(4)}</h3>
  if (line.startsWith('## '))
    return <h2 key={index} className="mb-2 mt-5 text-base font-bold tracking-tight text-foreground">{line.slice(3)}</h2>
  if (line.startsWith('---'))
    return <Separator key={index} className="my-3" />
  if (line.startsWith('| '))
    return <div key={index} className="overflow-x-auto"><div className="rounded bg-muted px-3 py-0.5 font-mono text-xs text-muted-foreground">{line}</div></div>
  if (line.startsWith('- ') || line.startsWith('* '))
    return <p key={index} className="flex gap-2 text-sm text-foreground"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />{line.slice(2)}</p>
  if (line.startsWith('```') || line === '')
    return <div key={index} className="h-1" />

  // Bold standalone lines: **text**
  if (line.startsWith('**') && line.endsWith('**'))
    return <p key={index} className="text-sm font-semibold text-foreground">{line.slice(2, -2)}</p>

  // Code content (indented or between backtick blocks)
  return <p key={index} className="whitespace-pre-wrap rounded bg-muted px-3 py-1 font-mono text-xs text-foreground/80">{line}</p>
}

export function SolutionPanel({ question, solution, upvoted, onUpvote, onClose }: SolutionPanelProps) {
  const lines = solution.markdown.split('\n')

  return (
    <div className="flex h-full flex-col border-l border-border bg-background">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <ExamBadge type={question.examType} />
            <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
              {question.year}
            </span>
            <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
              {question.marks}m
            </span>
          </div>
          <p className="line-clamp-3 text-sm font-medium leading-snug text-foreground">
            Q{question.number}. {question.body}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close solution"
          className="mt-0.5 shrink-0 rounded-md p-1 text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* ── Source + upvote ────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-border px-5 py-2">
        <Sparkles className="size-3 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">
          {solution.source === 'AI' ? 'AI-generated' : 'Manual'}
        </span>
        {solution.verified && (
          <>
            <span className="text-muted-foreground/40">·</span>
            <span className="text-xs font-medium text-primary">Verified</span>
          </>
        )}
        <div className="ml-auto">
          <button
            onClick={onUpvote}
            aria-label="Upvote this question"
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium',
              'transition-colors duration-75',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              upvoted
                ? 'bg-accent text-accent-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            <ThumbsUp className={cn('size-3', upvoted && 'fill-current text-primary')} />
            <span>{question.upvotes + (upvoted ? 1 : 0)}</span>
          </button>
        </div>
      </div>

      {/* ── Solution body ───────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="max-w-none space-y-2 text-sm text-foreground">
          {lines.map((line, i) => (
            <MarkdownLine key={i} line={line} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
