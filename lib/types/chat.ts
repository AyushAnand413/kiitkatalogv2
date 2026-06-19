// ── Chat types ────────────────────────────────────────────────────────────────
// Types for chat system including messages, citations, and suggested questions.
// Used by chat components and RAG chatbot functionality.

import type { ExamType } from './subjects'

export interface IChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  sources?: ICitedSource[]
  isStreaming?: boolean
}

export interface ICitedSource {
  questionId: string
  body: string
  year: number
  examType: ExamType
}

export interface ISuggestedQuestion {
  id: string
  text: string
}