import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { X, ThumbsUp, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import { Separator } from '@/components/ui/separator'
import type { IQuestion, ISolution } from '@/lib/types/questions'

// ── SolutionPanel ─────────────────────────────────────────────────────────────
// Side panel rendered alongside the PYQ table when a row is selected.
// Uses react-markdown + remark-gfm for robust rendering of AI-generated
// solutions — handles tables, code blocks, nested lists, and inline formatting.

// ── Markdown overrides — design system tokens ─────────────────────────────────

const MD: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  h1: ({ children }) => (
    <h1 className="mb-2 mt-5 text-base font-bold tracking-tight text-foreground">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-sm font-bold tracking-tight text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-1 mt-3 text-sm font-semibold text-foreground">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-2 text-sm leading-relaxed text-foreground">{children}</p>
  ),
  ul: ({ children }) => <ul className="mb-2 space-y-1 pl-4">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4">{children}</ol>,
  li: ({ children }) => <li className="text-sm leading-relaxed text-foreground">{children}</li>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  code: ({ className, children, ref, ...props }) => {
    const isBlock = !!className?.includes('language-')
    return isBlock ? (
      <code className="block overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-xs text-foreground" {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground" {...props}>
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="mb-3 mt-1 overflow-x-auto rounded-md bg-muted p-3">{children}</pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-primary pl-3 text-sm italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="mb-3 overflow-x-auto rounded-md border border-border">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-muted/50 text-xs font-semibold text-muted-foreground">{children}</thead>
  ),
  tbody: ({ children }) => <tbody className="divide-y divide-border">{children}</tbody>,
  tr:   ({ children }) => <tr>{children}</tr>,
  th:   ({ children }) => (
    <th className="px-3 py-2 text-left font-mono text-[10px] uppercase tracking-widest">{children}</th>
  ),
  td:   ({ children }) => <td className="px-3 py-2 text-sm text-foreground">{children}</td>,
  hr:   () => <Separator className="my-3" />,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  em:     ({ children }) => <em className="italic text-foreground">{children}</em>,
}

// ── Component ─────────────────────────────────────────────────────────────────

interface SolutionPanelProps {
  question: IQuestion
  solution: ISolution | null
  upvoted:  boolean
  onUpvote: () => void
  onClose:  () => void
}

export function SolutionPanel({ question, solution, upvoted, onUpvote, onClose }: SolutionPanelProps) {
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
          {solution ? (solution.source === 'AI' ? 'AI-generated' : 'Manual') : 'Solution pending'}
        </span>
        {solution?.verified && (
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
              'transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              upvoted
                ? 'bg-accent text-accent-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            <ThumbsUp key={String(upvoted)} className={cn('size-3', upvoted && 'fill-current text-primary animate-upvote-pop')} />
            <span>{question.upvotes + (upvoted ? 1 : 0)}</span>
          </button>
        </div>
      </div>

      {/* ── Solution body ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {solution ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
            {solution.markdown}
          </ReactMarkdown>
        ) : (
          <p className="text-sm text-muted-foreground">
            No solution available from the current API response.
          </p>
        )}
      </div>
    </div>
  )
}
