'use client'

import { use, useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { ChevronRight, ArrowLeft, Filter, FileText, BookOpen, Sparkles, ThumbsUp } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { ExamBadge } from '@/components/shared/exam-badge'
import { SolutionPanel } from '@/components/subject/solution-panel'
import { cn } from '@/lib/utils'
import { MOCK_SUBJECT_META } from '@/lib/mock/subjects'
import { MOCK_QUESTIONS, MOCK_SOLUTIONS, getMockSolution } from '@/lib/mock/questions'
import type { ExamType } from '@/lib/mock/subjects'
import type { IQuestion } from '@/lib/mock/questions'

// ── SubjectPage ───────────────────────────────────────────────────────────────
// Renders a filterable PYQ table for one subject, with a side solution panel.
// params.id maps to a subject record (e.g. "s3-1" = OOP Sem 3).
// Data is mocked until GET /api/subjects/:id/papers is wired to MongoDB.

// ── Sub-components ────────────────────────────────────────────────────────────

function TopicTag({ label }: { label: string }) {
  return (
    <span className="rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
      {label}
    </span>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const meta = MOCK_SUBJECT_META[id] ?? {
    code: id.toUpperCase(),
    name: 'Subject',
    semester: 1,
    totalPapers: 0,
    totalQuestions: 0,
    years: '—',
  }

  const allQuestions = MOCK_QUESTIONS[id] ?? []
  const allYears     = [...new Set(allQuestions.map((q) => q.year))].sort((a, b) => b - a)

  // ── Filter state ────────────────────────────────────────────────────────────
  const [activeYears, setActiveYears] = useState<number[]>([])
  const [activeTypes, setActiveTypes] = useState<ExamType[]>([])

  const toggleYear = useCallback((y: number) => {
    setActiveYears((prev) => prev.includes(y) ? prev.filter((x) => x !== y) : [...prev, y])
  }, [])

  const toggleType = useCallback((t: ExamType) => {
    setActiveTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])
  }, [])

  const filtered = allQuestions.filter((q) => {
    const yearOk = activeYears.length === 0 || activeYears.includes(q.year)
    const typeOk = activeTypes.length === 0 || activeTypes.includes(q.examType)
    return yearOk && typeOk
  })

  // ── Solution panel state ─────────────────────────────────────────────────────
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [upvoted, setUpvoted]       = useState<Set<string>>(new Set())

  const selectedQuestion = filtered.find((q) => q.id === selectedId) ?? null
  const solution = selectedQuestion
    ? (MOCK_SOLUTIONS[selectedQuestion.id] ?? getMockSolution(selectedQuestion))
    : null

  const handleRowClick = useCallback((q: IQuestion) => {
    setSelectedId((prev) => (prev === q.id ? null : q.id))
  }, [])

  const handleUpvote = useCallback((qId: string) => {
    setUpvoted((prev) => {
      const next = new Set(prev)
      next.has(qId) ? next.delete(qId) : next.add(qId)
      return next
    })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedId(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const panelOpen        = selectedQuestion !== null
  const activeFilterCount = activeYears.length + activeTypes.length

  return (
    <div className="flex min-h-screen flex-col">

      {/* ── Subject header ───────────────────────────────────────────────── */}
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8">

          <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/dashboard" className="flex items-center gap-1 transition-colors duration-75 hover:text-foreground">
              <ArrowLeft className="size-3" />
              Dashboard
            </Link>
            <ChevronRight className="size-3" />
            <span className="font-medium text-foreground">{meta.name}</span>
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">{meta.code}</span>
                <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                  Sem {meta.semester}
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">{meta.name}</h1>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {[
                { icon: FileText,  value: meta.totalPapers,    label: 'papers'    },
                { icon: BookOpen,  value: meta.totalQuestions, label: 'questions' },
                { icon: Sparkles,  value: Object.keys(MOCK_SOLUTIONS).length, label: 'solutions' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-muted-foreground">
                  <Icon className="size-3.5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">{value}</span>
                  <span className="text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Filter bar ───────────────────────────────────────────────────── */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Filter className="size-3" />
            Filter
          </div>
          <Separator orientation="vertical" className="h-4" />

          {/* Exam type chips */}
          <div className="flex items-center gap-1.5">
            {(['MID', 'END', 'SUPPLE'] as ExamType[]).map((t) => {
              const active = activeTypes.includes(t)
              const colorActive: Record<ExamType, string> = {
                MID:    'bg-blue-600 text-white',
                END:    'bg-primary text-primary-foreground',
                SUPPLE: 'bg-amber-500 text-white',
              }
              const colorDefault: Record<ExamType, string> = {
                MID:    'bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100',
                END:    'bg-accent text-accent-foreground border border-[#c3dfc9] hover:bg-accent/80',
                SUPPLE: 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100',
              }
              return (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active ? colorActive[t] : colorDefault[t]
                  )}
                >
                  {t}
                </button>
              )
            })}
          </div>

          <Separator orientation="vertical" className="h-4" />

          {/* Year chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {allYears.map((y) => (
              <button
                key={y}
                onClick={() => toggleYear(y)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-75',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  activeYears.includes(y)
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {y}
              </button>
            ))}
          </div>

          {activeFilterCount > 0 && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <button
                onClick={() => { setActiveYears([]); setActiveTypes([]) }}
                className="text-xs font-medium text-primary transition-colors duration-75 hover:underline"
              >
                Clear ({activeFilterCount})
              </button>
            </>
          )}

          <div className="ml-auto text-xs text-muted-foreground">
            {filtered.length} of {allQuestions.length} questions
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex flex-1">

        {/* PYQ table */}
        <div className={cn(
          'flex-1 overflow-x-auto transition-all duration-100',
          panelOpen ? 'hidden lg:block lg:w-[58%] lg:flex-none' : 'w-full'
        )}>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Q', 'Question', 'Topics', 'Year', 'Type', 'Marks', '↑'].map((h, i) => (
                  <th
                    key={h}
                    className={cn(
                      'px-4 py-2.5 text-left font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground',
                      i === 2 && 'hidden w-40 md:table-cell',
                      i === 3 && 'w-14 text-center px-3',
                      i === 4 && 'w-16 text-center px-3',
                      i === 5 && 'w-12 text-center px-3',
                      i === 6 && 'w-16 text-center px-3',
                      i === 0 && 'w-10',
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((q) => {
                const isSelected = selectedId === q.id
                return (
                  <tr
                    key={q.id}
                    onClick={() => handleRowClick(q)}
                    className={cn(
                      'cursor-pointer transition-colors duration-75',
                      isSelected ? 'border-l-2 border-l-primary bg-accent' : 'hover:bg-muted/30'
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{q.number}</td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-2 text-sm leading-snug text-foreground">{q.body}</p>
                      {q.hasSolution && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                          <Sparkles className="size-2.5" />
                          Solution available
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {q.topics.slice(0, 2).map((t) => <TopicTag key={t} label={t} />)}
                        {q.topics.length > 2 && (
                          <span className="text-[10px] text-muted-foreground">+{q.topics.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-xs text-muted-foreground">{q.year}</td>
                    <td className="px-3 py-3 text-center"><ExamBadge type={q.examType} /></td>
                    <td className="px-3 py-3 text-center font-mono text-xs font-medium text-foreground">{q.marks}</td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleUpvote(q.id) }}
                        aria-label="Upvote question"
                        className={cn(
                          'mx-auto flex items-center justify-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium',
                          'transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          upvoted.has(q.id) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <ThumbsUp className={cn('size-3', upvoted.has(q.id) && 'fill-current')} />
                        <span>{q.upvotes + (upvoted.has(q.id) ? 1 : 0)}</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">No questions match your filters</p>
              <button
                onClick={() => { setActiveYears([]); setActiveTypes([]) }}
                className="mt-2 text-xs font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Solution panel */}
        {panelOpen && selectedQuestion && solution && (
          <div className="w-full lg:w-[42%] lg:flex-none">
            <div className="sticky top-[105px] h-[calc(100vh-105px)] overflow-hidden">
              <SolutionPanel
                question={selectedQuestion}
                solution={solution}
                upvoted={upvoted.has(selectedQuestion.id)}
                onUpvote={() => handleUpvote(selectedQuestion.id)}
                onClose={() => setSelectedId(null)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
