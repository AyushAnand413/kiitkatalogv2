// ── Practice mode mock data & utilities ───────────────────────────────────────
// Types and helper functions for the practice session state machine.
// The actual questions come from lib/mock/questions.ts.

import type { IQuestion } from '@/lib/mock/questions'

// ── Types ─────────────────────────────────────────────────────────────────────

export type PracticeResult = 'correct' | 'review' | 'skipped'

export interface IPracticeQuestion extends IQuestion {
  result?: PracticeResult
  timeSpent: number   // seconds spent on this question
}

export interface IPracticeConfig {
  topics: string[]    // empty = all topics
  timeLimit: number   // seconds per question, 0 = no limit
  count: number       // max questions, 0 = all
}

export interface IPracticeSession {
  questions:  IPracticeQuestion[]
  currentIdx: number
  startedAt:  Date
  config:     IPracticeConfig
}

// ── Time limit presets ────────────────────────────────────────────────────────

export const TIME_PRESETS: Array<{ label: string; seconds: number }> = [
  { label: 'No limit', seconds: 0   },
  { label: '1 min',    seconds: 60  },
  { label: '2 min',    seconds: 120 },
  { label: '3 min',    seconds: 180 },
]

// ── Question count presets ────────────────────────────────────────────────────

export const COUNT_PRESETS = [5, 10, 15] as const

// ── Utilities ─────────────────────────────────────────────────────────────────

export function extractTopics(questions: IQuestion[]): string[] {
  const all = questions.flatMap((q) => q.topics)
  return [...new Set(all)].sort()
}

export function buildSession(
  questions: IQuestion[],
  config: IPracticeConfig
): IPracticeSession {
  let pool = config.topics.length > 0
    ? questions.filter((q) => q.topics.some((t) => config.topics.includes(t)))
    : [...questions]

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  if (config.count > 0) pool = pool.slice(0, config.count)

  return {
    questions:  pool.map((q) => ({ ...q, timeSpent: 0 })),
    currentIdx: 0,
    startedAt:  new Date(),
    config,
  }
}

export function sessionScore(questions: IPracticeQuestion[]): {
  correct: number
  review:  number
  skipped: number
  total:   number
  pct:     number
} {
  const correct = questions.filter((q) => q.result === 'correct').length
  const review  = questions.filter((q) => q.result === 'review').length
  const skipped = questions.filter((q) => q.result === 'skipped').length
  const total   = questions.length
  return { correct, review, skipped, total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 }
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
