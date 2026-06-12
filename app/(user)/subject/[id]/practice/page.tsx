'use client'

import { use, useState, useEffect, useCallback, useRef } from 'react'
import {
  Play, ChevronRight, CheckCircle2, RotateCcw,
  Clock, Target, BookOpen, Sparkles, AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ExamBadge } from '@/components/shared/exam-badge'
import { cn } from '@/lib/utils'
import type { IQuestion } from '@/lib/mock/questions'
import {
  extractTopics, buildSession, sessionScore, formatTime,
  TIME_PRESETS, COUNT_PRESETS,
} from '@/lib/mock/practice'
import type { IPracticeSession, IPracticeQuestion, PracticeResult } from '@/lib/mock/practice'
import { fetchSubjectQuestions } from '@/lib/api-client'

// ── PracticePage ──────────────────────────────────────────────────────────────
// Three-screen state machine: setup → question → results.
// Data is mocked until GET /api/subjects/:id/papers is wired to MongoDB.

type Screen = 'setup' | 'question' | 'results'

// ── Setup screen ──────────────────────────────────────────────────────────────

interface SetupScreenProps {
  allTopics:      string[]
  totalQuestions: number
  onStart:        (topics: string[], timeLimit: number, count: number) => void
}

function SetupScreen({ allTopics, totalQuestions, onStart }: SetupScreenProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [timeLimit,      setTimeLimit]      = useState(120)   // 2 min default
  const [count,          setCount]          = useState(10)

  const toggleTopic = (t: string) =>
    setSelectedTopics((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])

  const effectiveCount = Math.min(
    count || totalQuestions,
    selectedTopics.length > 0
      ? totalQuestions  // rough estimate when topics filtered
      : totalQuestions
  )

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-8">

      {/* Header */}
      <div className="mb-8">
        <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary">
          <Target className="size-5 text-primary-foreground" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-foreground">Practice Mode</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Questions from real PYQs — one at a time, with solutions revealed on demand.
        </p>
      </div>

      <div className="space-y-6">

        {/* Topic filter */}
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Topics
          </p>
          <p className="mb-3 text-xs text-muted-foreground">
            Leave all unselected to practice every topic.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allTopics.map((topic) => (
              <button
                key={topic}
                onClick={() => toggleTopic(topic)}
                className={cn(
                  'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-75',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selectedTopics.includes(topic)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Question count */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Questions
          </p>
          <div className="flex flex-wrap gap-2">
            {COUNT_PRESETS.map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className={cn(
                  'rounded-md px-4 py-2 text-sm font-medium transition-colors duration-75',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  count === n
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setCount(0)}
              className={cn(
                'rounded-md px-4 py-2 text-sm font-medium transition-colors duration-75',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                count === 0
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
            >
              All ({totalQuestions})
            </button>
          </div>
        </div>

        <Separator />

        {/* Time per question */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Time per question
          </p>
          <div className="flex flex-wrap gap-2">
            {TIME_PRESETS.map(({ label, seconds }) => (
              <button
                key={seconds}
                onClick={() => setTimeLimit(seconds)}
                className={cn(
                  'rounded-md px-4 py-2 text-sm font-medium transition-colors duration-75',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  timeLimit === seconds
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Start */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {effectiveCount > 0 ? effectiveCount : totalQuestions} questions
            {timeLimit > 0 && ` · ${formatTime(timeLimit)} each`}
            {selectedTopics.length > 0 && ` · ${selectedTopics.length} topic${selectedTopics.length > 1 ? 's' : ''}`}
          </p>
          <Button
            onClick={() => onStart(selectedTopics, timeLimit, count)}
          >
            <Play className="mr-1.5 size-3.5" />
            Start practice
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Question screen ───────────────────────────────────────────────────────────

interface QuestionScreenProps {
  session:   IPracticeSession
  onJudge:   (result: PracticeResult, timeSpent: number) => void
  onAbandon: () => void
}

function QuestionScreen({ session, onJudge, onAbandon }: QuestionScreenProps) {
  const q         = session.questions[session.currentIdx]
  const total     = session.questions.length
  const progress  = ((session.currentIdx) / total) * 100
  const timeLimit = session.config.timeLimit

  const [revealed,    setRevealed]    = useState(false)
  const [elapsed,     setElapsed]     = useState(0)
  const [timeExpired, setTimeExpired] = useState(false)
  const startRef = useRef(Date.now())

  // Reset per question
  useEffect(() => {
    setRevealed(false)
    setElapsed(0)
    setTimeExpired(false)
    startRef.current = Date.now()
  }, [session.currentIdx])

  // Timer — pauses automatically when the tab is hidden (e.g. phone notification)
  useEffect(() => {
    let pausedAt: number | null = null

    const onVisibility = () => {
      if (document.hidden) {
        pausedAt = Date.now()
      } else if (pausedAt !== null) {
        // Shift startRef forward by however long the tab was hidden
        startRef.current += Date.now() - pausedAt
        pausedAt = null
      }
    }

    document.addEventListener('visibilitychange', onVisibility)

    const id = setInterval(() => {
      if (document.hidden) return
      const spent = Math.floor((Date.now() - startRef.current) / 1000)
      setElapsed(spent)
      if (timeLimit > 0 && spent >= timeLimit) {
        setTimeExpired(true)
        setRevealed(true)
        clearInterval(id)
      }
    }, 500)

    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [session.currentIdx, timeLimit])

  const handleReveal = () => setRevealed(true)

  const handleJudge = (result: PracticeResult) => {
    const timeSpent = Math.floor((Date.now() - startRef.current) / 1000)
    onJudge(result, timeSpent)
  }

  const remaining   = timeLimit > 0 ? Math.max(0, timeLimit - elapsed) : null
  const timerUrgent = remaining !== null && remaining <= 30

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-8">

      {/* Progress bar + meta */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            Question {session.currentIdx + 1} <span className="font-normal text-muted-foreground">of {total}</span>
          </span>
          <div className="flex items-center gap-3">
            {remaining !== null && (
              <span className={cn(
                'flex items-center gap-1 font-mono font-semibold tabular-nums',
                timerUrgent ? 'text-destructive' : 'text-foreground'
              )}>
                <Clock className="size-3" />
                {formatTime(remaining)}
              </span>
            )}
            <button
              onClick={onAbandon}
              className="text-muted-foreground transition-colors duration-75 hover:text-foreground"
            >
              Quit
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="mb-4 rounded-lg border border-border bg-card p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <ExamBadge type={q.examType} />
          <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
            {q.year}
          </span>
          <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
            {q.marks} marks
          </span>
          <div className="flex flex-wrap gap-1">
            {q.topics.map((t) => (
              <span key={t} className="rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                {t}
              </span>
            ))}
          </div>
        </div>

        <p className="text-sm font-medium leading-relaxed text-foreground">{q.body}</p>

        {timeExpired && !revealed && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircle className="size-3.5 shrink-0 text-destructive" />
            <p className="text-xs font-medium text-destructive">Time&apos;s up — answer revealed</p>
          </div>
        )}
      </div>

      {/* Reveal / action buttons */}
      {!revealed ? (
        <Button onClick={handleReveal} className="w-full">
          <Sparkles className="mr-1.5 size-3.5" />
          Reveal answer
        </Button>
      ) : (
        <div className="space-y-4">
          {/* Solution */}
          <div className="rounded-lg border border-[#c3dfc9] bg-accent/40 p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary">
                Solution pending
              </span>
            </div>
            <div className="space-y-1 text-sm text-foreground">
              <p className="leading-relaxed text-muted-foreground">
                No solution available from the current API response.
              </p>
            </div>
          </div>

          {/* Judge buttons */}
          <div>
            <p className="mb-2 text-center text-xs text-muted-foreground">How did you do?</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleJudge('review')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-md border border-border bg-muted px-4 py-3',
                  'text-sm font-medium text-muted-foreground',
                  'transition-colors duration-75 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-700',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'dark:hover:bg-amber-950/40 dark:hover:text-amber-400'
                )}
              >
                <RotateCcw className="size-3.5" />
                Needs review
              </button>
              <button
                onClick={() => handleJudge('correct')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-md border border-[#c3dfc9] bg-accent px-4 py-3',
                  'text-sm font-medium text-accent-foreground',
                  'transition-colors duration-75 hover:bg-primary hover:border-primary hover:text-primary-foreground',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                )}
              >
                <CheckCircle2 className="size-3.5" />
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Results screen ────────────────────────────────────────────────────────────

interface ResultsScreenProps {
  questions:  IPracticeQuestion[]
  totalTime:  number    // seconds
  onRetry:    () => void
  onRetryMissed: () => void
}

function ResultsScreen({ questions, totalTime, onRetry, onRetryMissed }: ResultsScreenProps) {
  const score   = sessionScore(questions)
  const hasMissed = score.review > 0 || score.skipped > 0

  const resultConfig: Record<PracticeResult, { label: string; className: string }> = {
    correct: { label: 'Got it',       className: 'bg-accent text-accent-foreground border-[#c3dfc9]' },
    review:  { label: 'Needs review', className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400' },
    skipped: { label: 'Skipped',      className: 'bg-muted text-muted-foreground border-border' },
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-8">

      {/* Score summary */}
      <div className="mb-6 rounded-lg border border-border bg-card p-6 text-center">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Session complete
        </p>
        <p className="mb-4 text-5xl font-bold tracking-tight text-foreground">
          {score.pct}<span className="text-2xl text-muted-foreground">%</span>
        </p>

        {/* Stat row */}
        <div className="flex items-center justify-center divide-x divide-border">
          {[
            { value: score.correct, label: 'Got it',        color: 'text-primary'       },
            { value: score.review,  label: 'Needs review',  color: 'text-amber-600'     },
            { value: score.skipped, label: 'Skipped',       color: 'text-muted-foreground' },
            { value: formatTime(totalTime), label: 'Time',  color: 'text-foreground'    },
          ].map(({ value, label, color }) => (
            <div key={label} className="flex flex-col items-center gap-0.5 px-5 py-1">
              <span className={cn('text-xl font-bold', color)}>{value}</span>
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mb-6 flex gap-2">
        {hasMissed && (
          <Button variant="outline" onClick={onRetryMissed} className="flex-1">
            <RotateCcw className="mr-1.5 size-3.5" />
            Retry missed ({score.review + score.skipped})
          </Button>
        )}
        <Button onClick={onRetry} className={hasMissed ? '' : 'w-full'}>
          <Play className="mr-1.5 size-3.5" />
          New session
        </Button>
      </div>

      <Separator className="mb-5" />

      {/* Per-question breakdown */}
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Question breakdown
      </p>
      <div className="space-y-2">
        {questions.map((q, i) => {
          const cfg = resultConfig[q.result ?? 'skipped']
          return (
            <div key={q.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
              <span className="mt-0.5 font-mono text-xs text-muted-foreground">Q{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="line-clamp-1 text-xs font-medium text-foreground">{q.body}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <ExamBadge type={q.examType} />
                  <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                    {q.year}
                  </span>
                  <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                    {q.marks}m
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatTime(q.timeSpent)}
                  </span>
                </div>
              </div>
              <span className={cn('shrink-0 rounded border px-1.5 py-px text-[10px] font-medium', cfg.className)}>
                {cfg.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const [allQuestions, setAllQuestions] = useState<IQuestion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const allTopics    = extractTopics(allQuestions)

  const [screen,  setScreen]  = useState<Screen>('setup')
  const [session, setSession] = useState<IPracticeSession | null>(null)
  const sessionStartRef       = useRef<number>(0)
  const [totalTime, setTotalTime] = useState(0)

  useEffect(() => {
    let alive = true
    setIsLoading(true)

    fetchSubjectQuestions(id)
      .then((data) => {
        if (!alive) return
        setAllQuestions(data)
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setAllQuestions([])
        setError(error.message ?? 'Failed to load practice questions')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [id])

  // ── Session actions ──────────────────────────────────────────────────────────

  const handleStart = useCallback((topics: string[], timeLimit: number, count: number) => {
    const s = buildSession(allQuestions, { topics, timeLimit, count })
    if (s.questions.length === 0) return
    setSession(s)
    sessionStartRef.current = Date.now()
    setScreen('question')
  }, [allQuestions])

  const handleJudge = useCallback((result: PracticeResult, timeSpent: number) => {
    setSession((prev) => {
      if (!prev) return prev
      const updated = prev.questions.map((q, i) =>
        i === prev.currentIdx ? { ...q, result, timeSpent } : q
      )
      const nextIdx = prev.currentIdx + 1
      if (nextIdx >= prev.questions.length) {
        // Session complete
        setTotalTime(Math.floor((Date.now() - sessionStartRef.current) / 1000))
        setScreen('results')
        return { ...prev, questions: updated }
      }
      return { ...prev, questions: updated, currentIdx: nextIdx }
    })
  }, [])

  const handleRetry = useCallback(() => {
    setSession(null)
    setScreen('setup')
  }, [])

  const handleRetryMissed = useCallback(() => {
    if (!session) return
    const missed = session.questions.filter((q) => q.result !== 'correct')
    const s = buildSession(missed, session.config)
    setSession(s)
    sessionStartRef.current = Date.now()
    setScreen('question')
  }, [session])

  // ── Empty state ───────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Loading practice questions...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">{error}</p>
      </div>
    )
  }

  if (allQuestions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">No questions available for practice</p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Papers for this subject haven&apos;t been processed yet.
        </p>
      </div>
    )
  }

  // ── Screen routing ────────────────────────────────────────────────────────────

  if (screen === 'setup') {
    return (
      <SetupScreen
        allTopics={allTopics}
        totalQuestions={allQuestions.length}
        onStart={handleStart}
      />
    )
  }

  if (screen === 'question' && session) {
    return (
      <QuestionScreen
        session={session}
        onJudge={handleJudge}
        onAbandon={handleRetry}
      />
    )
  }

  if (screen === 'results' && session) {
    return (
      <ResultsScreen
        questions={session.questions}
        totalTime={totalTime}
        onRetry={handleRetry}
        onRetryMissed={handleRetryMissed}
      />
    )
  }

  return null
}
