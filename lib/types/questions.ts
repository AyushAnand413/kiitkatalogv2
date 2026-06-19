// ── Questions types ───────────────────────────────────────────────────────────
// Types for questions and solutions management.
// Used by question display components, practice mode, and solution functionality.

import type { ExamType } from './subjects'

export interface IQuestion {
  id: string
  number: number
  body: string
  topics: string[]
  marks: number
  year: number
  examType: ExamType
  upvotes: number
  hasSolution: boolean
}

export interface ISolution {
  questionId: string
  markdown: string
  source: 'AI' | 'MANUAL'
  verified: boolean
}