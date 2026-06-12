'use client'

import { use, useEffect, useState } from 'react'
import { BarChart2 } from 'lucide-react'
import { ExamBadge } from '@/components/shared/exam-badge'
import { cn } from '@/lib/utils'
import { computeAnalytics } from '@/lib/mock/analytics'
import { EXAM_TYPE_LABELS, type ExamType } from '@/lib/mock/subjects'
import type { IQuestion } from '@/lib/mock/questions'
import { fetchSubjectQuestions } from '@/lib/api-client'

// ── AnalyticsPage ─────────────────────────────────────────────────────────────
// Overview layout — answers the three questions students actually have:
//   1. What should I focus on?   → Top 5 topics
//   2. What type of questions?   → Exam split + marks breakdown
//   3. How reliable is this?     → Coverage note
//
// Client Component because it fetches subject paper/question data from API routes.

// ── Exam type colours ─────────────────────────────────────────────────────────

const EXAM_COLOR: Record<ExamType, string> = {
  midsem:        'bg-blue-500',
  'makeup-midsem': 'bg-blue-400',
  endsem:        'bg-primary',
  supplementary: 'bg-amber-500',
  quiz:          'bg-zinc-500',
  other:         'bg-zinc-500',
}

const EXAM_LABEL_COLOR: Record<ExamType, string> = {
  midsem:        'text-blue-600 dark:text-blue-400',
  'makeup-midsem': 'text-blue-600 dark:text-blue-400',
  endsem:        'text-primary',
  supplementary: 'text-amber-600 dark:text-amber-400',
  quiz:          'text-zinc-500',
  other:         'text-zinc-500',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [questions, setQuestions] = useState<IQuestion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setIsLoading(true)

    fetchSubjectQuestions(id)
      .then((data) => {
        if (!alive) return
        setQuestions(data)
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setQuestions([])
        setError(error.message ?? 'Failed to load analytics')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [id])

  const stats     = computeAnalytics(questions)

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BarChart2 className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Loading analytics...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BarChart2 className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">{error}</p>
      </div>
    )
  }

  // ── Empty state ───────────────────────────────────────────────────────────
  if (questions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BarChart2 className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">No data yet</p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Analytics will appear once papers are processed.
        </p>
      </div>
    )
  }

  // Derived values
  const top5          = stats.topicStats.slice(0, 5)
  const maxTopicCount = top5[0]?.count ?? 1
  const examTotal     = stats.totalQuestions
  const maxMarks      = Math.max(...stats.marksDistribution.map((m) => m.count), 1)
  const yearRange     = stats.yearStats.length > 0
    ? `${Math.min(...stats.yearStats.map((y) => y.year))}–${Math.max(...stats.yearStats.map((y) => y.year))}`
    : '—'
  const remainingTopics = stats.topicStats.length - 5
  const topTopic = top5[0]

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8">

      {/* ── Coverage note ────────────────────────────────────────────────── */}
      <p className="mb-10 text-sm text-muted-foreground">
        Based on{' '}
        <span className="font-semibold text-foreground">{stats.totalQuestions} questions</span>
        {' '}across{' '}
        <span className="font-semibold text-foreground">{stats.yearsCovered} years</span>
        {' '}({yearRange}).
      </p>

      {/* ── Section 1: Focus areas ───────────────────────────────────────── */}
      <section className="mb-10">
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-foreground">Focus areas</h2>
          <span className="text-xs text-muted-foreground">
            by frequency across all papers
          </span>
        </div>
        <p className="mb-5 text-xs text-muted-foreground">
          Topics that appear most — study these first.
        </p>

        <div className="space-y-4">
          {top5.map((t, i) => {
            const pct = Math.round((t.count / maxTopicCount) * 100)
            const examTypes = Object.keys(t.examTypes) as ExamType[]

            return (
              <div key={t.topic}>
                <div className="mb-1.5 flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {/* Rank */}
                    <span className="w-4 shrink-0 font-mono text-xs text-muted-foreground/60">
                      {i + 1}
                    </span>
                    {/* Topic name */}
                    <span className={cn(
                      'truncate text-sm',
                      i === 0 ? 'font-semibold text-foreground' : 'font-medium text-foreground'
                    )}>
                      {t.topic}
                    </span>
                    {/* Exam type badges */}
                    <div className="flex shrink-0 gap-1">
                      {examTypes.map((type) => (
                        <ExamBadge key={type} type={type} />
                      ))}
                    </div>
                  </div>
                  {/* Count */}
                  <span className="shrink-0 font-mono text-xs font-medium text-muted-foreground">
                    ×{t.count}
                  </span>
                </div>
                {/* Bar */}
                <div className="ml-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      i === 0 ? 'bg-primary' : 'bg-primary/40'
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {remainingTopics > 0 && (
          <p className="ml-6 mt-3 text-[11px] text-muted-foreground">
            + {remainingTopics} more topic{remainingTopics > 1 ? 's' : ''} with lower frequency
          </p>
        )}
      </section>

      {/* ── Divider ──────────────────────────────────────────────────────── */}
      <div className="mb-10 h-px w-full bg-border" />

      {/* ── Section 2: Exam pattern ──────────────────────────────────────── */}
      <section className="mb-10">
        <h2 className="mb-1 text-sm font-semibold text-foreground">Exam pattern</h2>
        <p className="mb-5 text-xs text-muted-foreground">
          How questions are distributed by exam type and marks.
        </p>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">

          {/* Exam type split */}
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              By exam type
            </p>

            {/* Proportional bar */}
            <div className="mb-4 flex h-2.5 w-full overflow-hidden rounded-full">
              {(['midsem', 'makeup-midsem', 'endsem', 'supplementary', 'quiz', 'other'] as ExamType[]).map((type) => {
                const count = stats.examDistribution[type]
                if (count === 0) return null
                return (
                  <div
                    key={type}
                    className={cn('h-full first:rounded-l-full last:rounded-r-full', EXAM_COLOR[type])}
                    style={{ width: `${(count / examTotal) * 100}%` }}
                    title={`${type}: ${count}`}
                  />
                )
              })}
            </div>

            <div className="space-y-2.5">
              {(['midsem', 'makeup-midsem', 'endsem', 'supplementary', 'quiz', 'other'] as ExamType[]).map((type) => {
                const count = stats.examDistribution[type]
                if (count === 0) return null
                const pct = Math.round((count / examTotal) * 100)
                return (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn('size-2 shrink-0 rounded-sm', EXAM_COLOR[type])} />
                      <span className={cn('text-xs font-medium', EXAM_LABEL_COLOR[type])}>
                        {EXAM_TYPE_LABELS[type]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 overflow-hidden rounded-full bg-muted" style={{ height: '4px' }}>
                        <div
                          className={cn('h-full rounded-full', EXAM_COLOR[type])}
                          style={{ width: `${pct}%`, opacity: 0.6 }}
                        />
                      </div>
                      <span className="w-12 text-right font-mono text-xs text-muted-foreground">
                        {count} · {pct}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Marks breakdown */}
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              By marks
            </p>
            <div className="space-y-2.5">
              {stats.marksDistribution.map(({ marks, count }) => {
                const pct = Math.round((count / maxMarks) * 100)
                return (
                  <div key={marks} className="flex items-center justify-between">
                    <span className="w-8 font-mono text-xs font-medium text-foreground">
                      {marks}m
                    </span>
                    <div className="mx-3 flex-1 overflow-hidden rounded-full bg-muted" style={{ height: '4px' }}>
                      <div
                        className="h-full rounded-full bg-primary/50"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-20 text-right font-mono text-xs text-muted-foreground">
                      {count} question{count > 1 ? 's' : ''}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 3: Study tip (auto-generated) ────────────────────────── */}
      {topTopic && (
        <>
          <div className="mb-10 h-px w-full bg-border" />
          <section>
            <div className="rounded-lg border border-[#c3dfc9] bg-accent px-5 py-4">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-primary/80">
                Suggested focus
              </p>
              <p className="text-sm text-foreground">
                <span className="font-semibold">{topTopic.topic}</span>
                {' '}appears in{' '}
                <span className="font-semibold">{topTopic.count} questions</span>
                {' '}across{' '}
                {(Object.keys(topTopic.examTypes) as ExamType[]).map((t, i, arr) => (
                  <span key={t}>
                    <span className={EXAM_LABEL_COLOR[t]}>{t}</span>
                    {i < arr.length - 1 && ' and '}
                  </span>
                ))}
                {' '}exams — the single highest-frequency topic in this subject.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
