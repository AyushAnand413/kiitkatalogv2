// ── Papers types ──────────────────────────────────────────────────────────────
// Types for papers management including upload status and paper metadata.
// Used by papers components and document processing functionality.

import type { ExamType } from './subjects'

export type ParseStatus = 'pending' | 'processing' | 'done' | 'failed' | 'needs_review'

export interface IPaperRecord {
  id:            string
  subjectId:     string
  year:          number
  examType:      ExamType
  fileName:      string
  fileUrl:       string       // Cloudflare R2 public URL (mock: '#')
  fileSizeMb:    number
  questionCount: number       // 0 if not yet parsed
  parseStatus:   ParseStatus
  uploadedAt:    string
  r2StorageKey?:  string
}