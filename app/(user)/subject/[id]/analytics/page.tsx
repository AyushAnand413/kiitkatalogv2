import { BookOpen, BarChart2, CalendarDays, TrendingUp } from 'lucide-react'
import { ExamBadge } from '@/components/shared/exam-badge'
import { cn } from '@/lib/utils'
import { MOCK_QUESTIONS } from '@/lib/mock/questions'
import { computeAnalytics } from '@/lib/mock/analytics'
import type { ExamType } from '@/lib/mock/subjects'

// ── AnalyticsPage ─────────────────────────────────────────────────────────────
// Server Component — no interactivity needed. Derives all stats from question
// data via computeAnalytics(). No hardcoded chart values.
// Replace MOCK_QUESTIONS with a real DB fetch once the backend is wired.

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>
  value: string | number
  label: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="size-4 text-primary" />
      </div>
      <div>
        <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </p>
  )
}

// ── Exam type config ──────────────────────────────────────────────────────────

const EXAM_BAR_COLOR: Record<ExamType, string> = {
  MID:    'bg-blue-500',
  END:    'bg-primary',
  SUPPLE: 'bg-amber-500',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }  = await params
  const questions = MOCK_QUESTIONS[id] ?? []
  const stats     = computeAnalytics(questions)

  // ── Empty state ───────────────────────────────────────────────────────────
  if (questions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BarChart2 className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">
          No data yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Analytics will appear once papers are processed.
        </p>
      </div>
    )
  }

  const maxTopicCount = stats.topicStats[0]?.count ?? 1
  const maxYearTotal  = Math.max(...stats.yearStats.map((y) => y.total), 1)
  const maxMarks      = Math.max(...stats.marksDistribution.map((m) => m.count), 1)
  const examTotal     = stats.totalQuestions

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">

      {/* ── Overview stat cards ──────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard icon={BarChart2}     value={stats.totalQuestions} label="Total questions"  />
        <StatCard icon={TrendingUp}    value={stats.uniqueTopics}   label="Unique topics"    />
        <StatCard icon={CalendarDays}  value={stats.yearsCovered}   label="Years of data"    />
        <StatCard icon={BookOpen}      value={stats.highYieldTopics.length} label="High-yield topics" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

        {/* ── Left column: topic frequency ─────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Topic frequency */}
          <div>
            <SectionLabel>Topic frequency</SectionLabel>
            <div className="space-y-2.5">
              {stats.topicStats.map((t) => {
                const isHighYield = t.count >= 2
                return (
                  <div key={t.topic}>
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        {isHighYield && (
                          <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                        <span className={cn(
                          'truncate text-sm',
                          isHighYield ? 'font-medium text-foreground' : 'text-muted-foreground'
                        )}>
                          {t.topic}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          {t.count}
                        </span>
                        <div className="flex gap-1">
                          {(Object.entries(t.examTypes) as [ExamType, number][]).map(([type]) => (
                            <ExamBadge key={type} type={type} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {/* Bar */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          isHighYield ? 'bg-primary' : 'bg-muted-foreground/30'
                        )}
                        style={{ width: `${(t.count / maxTopicCount) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              <span className="inline-flex size-1.5 rounded-full bg-primary align-middle" />{' '}
              Green dot = appears in 2+ questions
            </p>
          </div>

          {/* Year-wise breakdown */}
          <div>
            <SectionLabel>Questions per year</SectionLabel>
            {/* Legend */}
            <div className="mb-3 flex items-center gap-4">
              {[
                { color: 'bg-blue-500',  label: 'MID'    },
                { color: 'bg-primary',   label: 'END'    },
                { color: 'bg-amber-500', label: 'SUPPLE' },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className={`size-2 rounded-sm ${color}`} />
                  <span className="text-[11px] text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2.5">
              {stats.yearStats.map((y) => (
                <div key={y.year}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-foreground">{y.year}</span>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      {y.mid   > 0 && <span className="text-blue-500">{y.mid}  MID</span>}
                      {y.end   > 0 && <span className="text-primary">{y.end}   END</span>}
                      {y.supple > 0 && <span className="text-amber-500">{y.supple} SUP</span>}
                      <span className="font-medium text-foreground">{y.total} total</span>
                    </div>
                  </div>
                  {/* Segmented bar — each exam type proportional */}
                  <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    {y.mid > 0 && (
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${(y.mid / maxYearTotal) * 100}%` }}
                      />
                    )}
                    {y.end > 0 && (
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(y.end / maxYearTotal) * 100}%` }}
                      />
                    )}
                    {y.supple > 0 && (
                      <div
                        className="h-full bg-amber-500"
                        style={{ width: `${(y.supple / maxYearTotal) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right column: distributions ──────────────────────────────── */}
        <div className="space-y-6">

          {/* Exam type distribution */}
          <div>
            <SectionLabel>Exam type split</SectionLabel>

            {/* Segmented proportion bar */}
            <div className="mb-4 flex h-3 w-full overflow-hidden rounded-md">
              {(['MID', 'END', 'SUPPLE'] as ExamType[]).map((type) => {
                const count = stats.examDistribution[type]
                if (count === 0) return null
                return (
                  <div
                    key={type}
                    className={cn('h-full first:rounded-l-md last:rounded-r-md', EXAM_BAR_COLOR[type])}
                    style={{ width: `${(count / examTotal) * 100}%` }}
                    title={`${type}: ${count}`}
                  />
                )
              })}
            </div>

            <div className="space-y-2">
              {(['MID', 'END', 'SUPPLE'] as ExamType[]).map((type) => {
                const count = stats.examDistribution[type]
                const pct   = examTotal > 0 ? Math.round((count / examTotal) * 100) : 0
                return (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn('size-2 rounded-sm', EXAM_BAR_COLOR[type])} />
                      <ExamBadge type={type} />
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-foreground">{count}</span>
                      <span className="text-muted-foreground">{pct}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Marks distribution */}
          <div>
            <SectionLabel>Marks distribution</SectionLabel>
            <div className="space-y-2">
              {stats.marksDistribution.map(({ marks, count }) => (
                <div key={marks}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-foreground">{marks}m</span>
                    <span className="text-muted-foreground">{count} question{count > 1 ? 's' : ''}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary/60"
                      style={{ width: `${(count / maxMarks) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Year coverage chips */}
          <div>
            <SectionLabel>Years covered</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {stats.yearStats
                .slice()
                .sort((a, b) => a.year - b.year)
                .map((y) => (
                  <span
                    key={y.year}
                    className="rounded-md border border-border bg-muted px-2.5 py-1 font-mono text-xs font-medium text-foreground"
                  >
                    {y.year}
                  </span>
                ))}
            </div>
          </div>

          {/* High-yield callout */}
          {stats.highYieldTopics.length > 0 && (
            <div className="rounded-lg border border-[#c3dfc9] bg-accent p-4">
              <p className="mb-2 text-xs font-semibold text-primary">High-yield topics</p>
              <p className="mb-3 text-[11px] text-muted-foreground">
                These appear in 2 or more questions — prioritise them.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {stats.highYieldTopics.map((t) => (
                  <span
                    key={t.topic}
                    className="flex items-center gap-1 rounded-md border border-[#c3dfc9] bg-background px-2 py-1 text-[11px] font-medium text-foreground"
                  >
                    {t.topic}
                    <span className="font-mono text-[10px] text-primary">×{t.count}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
