// ── Practice types ────────────────────────────────────────────────────────────
// Types for practice session state management and configuration.
// Used by practice mode components and session tracking functionality.

import type { IQuestion } from './questions'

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