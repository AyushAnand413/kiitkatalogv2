'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Download, ArrowLeft, FileText, BarChart2, BookOpen,
  ChevronDown, ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { IPaperRecord } from '@/lib/types/papers'
import type { IQuestion, ISolution } from '@/lib/types/questions'

// ── PaperViewer ───────────────────────────────────────────────────────────────
// 3-panel layout for reading a question paper:
//   Left  — questions from this paper with expandable solutions
//   Centre — PDF embed (placeholder when mock URL is '#')
//   Right  — chapter-wise analytics for this paper's question set

interface PaperViewerProps {
  paper:     IPaperRecord
  subjectId: string
  questions: IQuestion[]
  solutions: Record<string, ISolution>
}

export function PaperViewer({ paper, subjectId, questions, solutions }: PaperViewerProps) {
  const [leftOpen,    setLeftOpen]    = useState(false)
  const [rightOpen,   setRightOpen]   = useState(false)
  const [expandedQId, setExpandedQId] = useState<string | null>(null)

  const [pdfUrl, setPdfUrl] = useState<string>('#'); // Defaults to the placeholder

  useEffect(() => {
    async function fetchPresignedUrl() {
      // Assuming r2StorageKey exists on the paper object. 
      // (Make sure to add it to your IPaperRecord type if you haven't yet!)
      if (!paper.r2StorageKey) return; 

      try {
        const response = await fetch(`/api/r2-read-url?r2StorageKey=${encodeURIComponent(paper.r2StorageKey)}`);
        if (!response.ok) throw new Error('Failed to fetch presigned URL');
        
        const url = await response.json();
        setPdfUrl(url);
      } catch (error) {
        console.error('Error fetching R2 URL:', error);
      }
    }

    fetchPresignedUrl();
  }, [paper.r2StorageKey]);

  // ── Analytics derived from this paper's questions ─────────────────────────
  const topicCounts: Record<string, number> = {}
  const marksCounts: Record<number, number> = {}
  for (const q of questions) {
    for (const t of q.topics) topicCounts[t] = (topicCounts[t] ?? 0) + 1
    marksCounts[q.marks] = (marksCounts[q.marks] ?? 0) + 1
  }
  const topicList      = Object.entries(topicCounts).sort((a, b) => b[1] - a[1])
  const maxTopicCount  = topicList[0]?.[1] ?? 1
  const marksList      = Object.entries(marksCounts)
    .map(([m, c]) => ({ marks: Number(m), count: c }))
    .sort((a, b) => b.marks - a.marks)
  const maxMarksCount  = Math.max(...marksList.map((m) => m.count), 1)

  const panelToggleClass = (active: boolean) => cn(
    'flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium',
    'transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    active
      ? 'bg-primary/10 text-primary hover:bg-primary/20'
      : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
  )

  console.log(paper);
  return (
    <div className="flex flex-1 flex-col overflow-hidden">

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4 py-2 sm:px-6">

        {/* Left side: back + paper info */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`/subject/${subjectId}/papers`}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5',
              'text-xs font-medium text-muted-foreground',
              'transition-colors duration-75 hover:bg-muted hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            )}
          >
            <ArrowLeft className="size-3.5" />
            All papers
          </Link>
          <div className="h-4 w-px shrink-0 bg-border" />
          <ExamBadge type={paper.examType} />
          <span className="font-mono text-xs text-muted-foreground">{paper.year}</span>
          <span className="text-muted-foreground/40">·</span>
          <span className="truncate font-mono text-xs font-medium text-foreground">
            {paper.fileName}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">{paper.fileSizeMb} MB</span>
        </div>

        {/* Right side: panel toggles + download */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* TODO : Enable this when required backend funcionality and database is ready */}
          {/*
          <button onClick={() => setLeftOpen((v) => !v)} className={panelToggleClass(leftOpen)}>
            <BookOpen className="size-3" />
            Questions
          </button>
          <button onClick={() => setRightOpen((v) => !v)} className={panelToggleClass(rightOpen)}>
            <BarChart2 className="size-3" />
            Analytics
          </button>
          */}
          <div className="mx-1 h-4 w-px bg-border" />
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5',
              'text-xs font-medium text-primary-foreground',
              'transition-colors duration-75 hover:bg-[oklch(0.422_0.11_143)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
          >
            <Download className="size-3" />
            Download
          </a>
        </div>
      </div>

      {/* ── 3-panel body ────────────────────────────────────────────────── */}
      <div className="flex min-h-0 flex-1 overflow-hidden">

        {/* ── Left panel: Questions + Solutions ─────────────────────────── */}
        {/* TODO : Enable this when required backend funcionality and database is ready */}
        {false && leftOpen && (
          <div className="flex w-72 shrink-0 flex-col overflow-hidden border-r border-border">
            <div className="shrink-0 border-b border-border bg-muted/40 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Questions ({questions.length})
              </p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {questions.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                  <FileText className="mb-2 size-6 text-muted-foreground/40" />
                  <p className="text-xs text-muted-foreground">
                    No questions extracted for this paper yet.
                  </p>
                </div>
              ) : (
                questions.map((q) => {
                  const isExpanded = expandedQId === q.id
                  const sol        = solutions[q.id]

                  return (
                    <div
                      key={q.id}
                      className={cn(
                        'border-b border-border',
                        isExpanded && 'border-l-[3px] border-l-primary'
                      )}
                    >
                      {/* Question row */}
                      <button
                        onClick={() => setExpandedQId(isExpanded ? null : q.id)}
                        className={cn(
                          'w-full px-4 py-3 text-left',
                          'transition-colors duration-75 hover:bg-muted/50',
                          'focus-visible:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-ring',
                          isExpanded && 'bg-accent'
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0 font-mono text-[11px] text-muted-foreground/60">
                            Q{q.number}
                          </span>
                          <span className="flex-1 text-xs leading-relaxed text-foreground line-clamp-2">
                            {q.body}
                          </span>
                          <div className="flex shrink-0 items-center gap-1.5 mt-0.5">
                            <span className="rounded bg-muted px-1.5 py-px font-mono text-[10px] font-medium text-muted-foreground">
                              {q.marks}m
                            </span>
                            {isExpanded
                              ? <ChevronDown className="size-3 text-muted-foreground" />
                              : <ChevronRight className="size-3 text-muted-foreground" />
                            }
                          </div>
                        </div>

                        {/* Topic chips */}
                        {q.topics.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1 pl-5">
                            {q.topics.map((t) => (
                              <span
                                key={t}
                                className="rounded bg-muted px-1.5 py-px text-[10px] text-muted-foreground"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>

                      {/* Expandable solution */}
                      {isExpanded && (
                        <div className="border-t border-border bg-background px-4 py-3">
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-primary/80">
                            Solution
                          </p>
                          {sol ? (
                            <div className={cn(
                              'text-xs leading-relaxed text-foreground',
                              '[&_h1]:mb-1 [&_h1]:text-xs [&_h1]:font-semibold',
                              '[&_h2]:mb-1 [&_h2]:text-xs [&_h2]:font-semibold',
                              '[&_h3]:mb-1 [&_h3]:text-xs [&_h3]:font-medium',
                              '[&_p]:mb-1.5',
                              '[&_ul]:pl-4 [&_ul]:space-y-0.5',
                              '[&_ol]:pl-4 [&_ol]:space-y-0.5',
                              '[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[11px]',
                              '[&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-2.5 [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0',
                              '[&_hr]:my-2 [&_hr]:border-border',
                              '[&_strong]:font-semibold',
                            )}>
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {sol.markdown}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <p className="text-[11px] text-muted-foreground">
                              No solution available yet.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* ── Centre panel: PDF viewer ───────────────────────────────────── */}
        <div className="flex min-w-0 flex-1 flex-col bg-muted/20">
          {pdfUrl === '#' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="flex size-16 items-center justify-center rounded-lg border border-border bg-background">
                <FileText className="size-8 text-muted-foreground/40" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  PDF preview not available
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground/70">
                  Download the original file to view the paper.
                </p>
              </div>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex items-center gap-1.5 rounded-md bg-primary px-4 py-2',
                  'text-xs font-medium text-primary-foreground',
                  'transition-colors duration-75 hover:bg-[oklch(0.422_0.11_143)]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                )}
              >
                <Download className="size-3.5" />
                Download PDF
              </a>
            </div>
          ) : (
            <iframe
              src={pdfUrl}
              className="flex-1 w-full border-none"
              title={paper.fileName}
            />
          )}
        </div>

        {/* ── Right panel: Chapter-wise analytics ───────────────────────── */}
        {/* TODO : Enable this when required backend funcionality and database is ready */}
        {false && rightOpen && (
          <div className="flex w-64 shrink-0 flex-col overflow-hidden border-l border-border">
            <div className="shrink-0 border-b border-border bg-muted/40 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Paper analytics
              </p>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">

              {/* Topics covered */}
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Topics covered
                </p>
                {topicList.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No data yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {topicList.map(([topic, count]) => {
                      const pct = Math.round((count / maxTopicCount) * 100)
                      return (
                        <div key={topic}>
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-medium text-foreground">
                              {topic}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                              ×{count}
                            </span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary/50"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Marks distribution */}
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Marks breakdown
                </p>
                {marksList.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No data yet.</p>
                ) : (
                  <div className="space-y-2">
                    {marksList.map(({ marks, count }) => {
                      const pct = Math.round((count / maxMarksCount) * 100)
                      return (
                        <div key={marks} className="flex items-center gap-2">
                          <span className="w-6 shrink-0 font-mono text-[11px] font-medium text-foreground">
                            {marks}m
                          </span>
                          <div className="flex-1 overflow-hidden rounded-full bg-muted" style={{ height: '4px' }}>
                            <div
                              className="h-full rounded-full bg-primary/60"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 shrink-0 text-right font-mono text-[11px] text-muted-foreground">
                            {count}q
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Summary card */}
              {questions.length > 0 && (
                <div className="rounded-lg border border-[#c3dfc9] bg-accent px-4 py-3">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-primary/80">
                    Summary
                  </p>
                  <p className="text-xs text-foreground">
                    <span className="font-semibold">{questions.length} question{questions.length > 1 ? 's' : ''}</span>
                    {' '}across{' '}
                    <span className="font-semibold">{topicList.length} topic{topicList.length > 1 ? 's' : ''}</span>
                  </p>
                  {topicList[0] && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Highest focus:{' '}
                      <span className="font-medium text-foreground">{topicList[0][0]}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
