'use client'

import { use, useEffect, useState } from 'react'
import { FileText } from 'lucide-react'
import { PaperCard } from '@/components/subject/paper-card'
import { cn } from '@/lib/utils'
import type { ExamType } from '@/lib/types/subjects'
import type { IPaperRecord } from '@/lib/types/papers'
import { fetchPapers } from '@/lib/api-client'

// ── PapersPage ────────────────────────────────────────────────────────────────
// Full question paper browser — download PDFs, see parse status, link to PYQs.
// Header and tabs are provided by the parent SubjectLayout.
// Data is mocked until GET /api/subjects/:id/papers is wired to MongoDB.

type FilterType = ExamType | 'ALL'

const FILTER_OPTIONS: { label: string; value: FilterType }[] = [
  { label: 'All',   value: 'ALL'           },
  { label: 'MID',   value: 'midsem'        },
  { label: 'MAKEUP',value: 'makeup-midsem' },
  { label: 'END',   value: 'endsem'        },
  { label: 'SUPPLE',value: 'supplementary' },
  { label: 'QUIZ',  value: 'quiz'          },
  { label: 'OTHER', value: 'other'         },
]

export default function PapersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }   = use(params)
  const [allPapers, setAllPapers] = useState<IPaperRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeFilter, setActiveFilter] = useState<FilterType>('ALL')

  useEffect(() => {
    let alive = true
    setIsLoading(true)

    fetchPapers(id)
      .then((data) => {
        if (!alive) return
        setAllPapers(data)
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setAllPapers([])
        setError(error.message ?? 'Failed to load papers')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [id])

  const filtered = activeFilter === 'ALL'
    ? allPapers
    : allPapers.filter((p) => p.examType === activeFilter)

  // Group by year descending
  const byYear = filtered.reduce<Record<number, typeof filtered>>((acc, p) => {
    if (!acc[p.year]) acc[p.year] = []
    acc[p.year].push(p)
    return acc
  }, {})
  const years = Object.keys(byYear).map(Number).sort((a, b) => b - a)

  const counts: Record<FilterType, number> = {
    ALL:           allPapers.length,
    midsem:        allPapers.filter((p) => p.examType === 'midsem').length,
    'makeup-midsem': allPapers.filter((p) => p.examType === 'makeup-midsem').length,
    endsem:        allPapers.filter((p) => p.examType === 'endsem').length,
    supplementary: allPapers.filter((p) => p.examType === 'supplementary').length,
    quiz:          allPapers.filter((p) => p.examType === 'quiz').length,
    other:         allPapers.filter((p) => p.examType === 'other').length,
  }

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">

      {/* ── Header row ───────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Question Papers</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Download original PDFs or browse extracted questions.
          </p>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map(({ label, value }) => {
            if (value !== 'ALL' && counts[value] === 0) return null;
            return (
              <button
                key={value}
                onClick={() => setActiveFilter(value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium',
                  'transition-colors duration-75',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  activeFilter === value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {label}
                <span className={cn(
                  'rounded px-1 py-px text-[10px] font-semibold',
                  activeFilter === value
                    ? 'bg-white/20 text-primary-foreground'
                    : 'bg-background text-muted-foreground'
                )}>
                  {counts[value]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Papers grouped by year ────────────────────────────────────────── */}
      {isLoading ? (
        <div className="rounded-lg border border-dashed border-border py-20 text-center text-sm text-muted-foreground">
          Loading papers...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-dashed border-border py-20 text-center text-sm text-destructive">
          {error}
        </div>
      ) : years.length > 0 ? (
        <div className="space-y-8">
          {years.map((year) => (
            <div key={year}>
              {/* Year heading */}
              <div className="mb-3 flex items-center gap-3">
                <h3 className="font-mono text-sm font-semibold text-foreground">{year}</h3>
                <div className="h-px flex-1 bg-border" />
                <span className="text-[11px] text-muted-foreground">
                  {byYear[year].length} paper{byYear[year].length > 1 ? 's' : ''}
                </span>
              </div>

              {/* Paper cards */}
              <div className="space-y-2.5">
                {byYear[year].map((paper) => (
                  <PaperCard key={paper.id} paper={paper} subjectId={id} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ── Empty state ─────────────────────────────────────────────────── */
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
          <FileText className="mb-3 size-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            {activeFilter === 'ALL'
              ? 'No papers uploaded yet'
              : `No ${activeFilter} papers found`}
          </p>
          {activeFilter !== 'ALL' && (
            <button
              onClick={() => setActiveFilter('ALL')}
              className="mt-2 text-xs font-medium text-primary hover:underline"
            >
              View all papers
            </button>
          )}
        </div>
      )}
    </div>
  )
}
