// ── Semester mock data ────────────────────────────────────────────────────────
// Placeholder until GET /api/semesters is wired to MongoDB.

export interface ISemesterMeta {
  id: number
  label: string
  subjects: number
  papers: number
}

export const MOCK_SEMESTERS: ISemesterMeta[] = [
  { id: 1, label: 'S1', subjects: 8, papers: 186 },
  { id: 2, label: 'S2', subjects: 7, papers: 172 },
  { id: 3, label: 'S3', subjects: 8, papers: 224 },
  { id: 4, label: 'S4', subjects: 8, papers: 198 },
  { id: 5, label: 'S5', subjects: 7, papers: 165 },
  { id: 6, label: 'S6', subjects: 6, papers: 143 },
  { id: 7, label: 'S7', subjects: 5, papers: 112 },
  { id: 8, label: 'S8', subjects: 4, papers: 89 },
]
