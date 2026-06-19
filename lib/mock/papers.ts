// ── Papers mock data ──────────────────────────────────────────────────────────
// Placeholder until GET /api/subjects/:id/papers is wired to MongoDB.
// Each record represents one uploaded question paper PDF in Cloudflare R2.
// parse_status reflects the AI extraction pipeline state.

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
//   r2StorageKey: string
}

// ── Papers keyed by subject id ────────────────────────────────────────────────

export const MOCK_PAPERS: Record<string, IPaperRecord[]> = {
  's3-1': [
    { id: 'p1',  subjectId: 's3-1', year: 2024, examType: 'midsem',   fileName: 'CS21001_MID_2024.pdf',   fileUrl: '#', fileSizeMb: 1.2, questionCount: 8,  parseStatus: 'done',       uploadedAt: '2 days ago'   },
    { id: 'p2',  subjectId: 's3-1', year: 2024, examType: 'endsem',   fileName: 'CS21001_END_2024.pdf',   fileUrl: '#', fileSizeMb: 2.1, questionCount: 14, parseStatus: 'done',       uploadedAt: '2 days ago'   },
    { id: 'p3',  subjectId: 's3-1', year: 2024, examType: 'supplementary',fileName: 'CS21001_SUP_2024.pdf',   fileUrl: '#', fileSizeMb: 1.4, questionCount: 6,  parseStatus: 'done',       uploadedAt: '1 week ago'   },
    { id: 'p4',  subjectId: 's3-1', year: 2023, examType: 'midsem',   fileName: 'CS21001_MID_2023.pdf',   fileUrl: '#', fileSizeMb: 1.1, questionCount: 9,  parseStatus: 'done',       uploadedAt: '3 months ago' },
    { id: 'p5',  subjectId: 's3-1', year: 2023, examType: 'endsem',   fileName: 'CS21001_END_2023.pdf',   fileUrl: '#', fileSizeMb: 2.3, questionCount: 12, parseStatus: 'done',       uploadedAt: '3 months ago' },
    { id: 'p6',  subjectId: 's3-1', year: 2022, examType: 'midsem',   fileName: 'CS21001_MID_2022.pdf',   fileUrl: '#', fileSizeMb: 1.0, questionCount: 8,  parseStatus: 'done',       uploadedAt: '1 year ago'   },
    { id: 'p7',  subjectId: 's3-1', year: 2022, examType: 'endsem',   fileName: 'CS21001_END_2022.pdf',   fileUrl: '#', fileSizeMb: 1.9, questionCount: 10, parseStatus: 'done',       uploadedAt: '1 year ago'   },
    { id: 'p8',  subjectId: 's3-1', year: 2021, examType: 'midsem',   fileName: 'CS21001_MID_2021.pdf',   fileUrl: '#', fileSizeMb: 1.0, questionCount: 7,  parseStatus: 'done',       uploadedAt: '2 years ago'  },
    { id: 'p9',  subjectId: 's3-1', year: 2021, examType: 'endsem',   fileName: 'CS21001_END_2021.pdf',   fileUrl: '#', fileSizeMb: 2.0, questionCount: 11, parseStatus: 'done',       uploadedAt: '2 years ago'  },
    { id: 'p10', subjectId: 's3-1', year: 2020, examType: 'endsem',   fileName: 'CS21001_END_2020.pdf',   fileUrl: '#', fileSizeMb: 1.7, questionCount: 0,  parseStatus: 'processing', uploadedAt: '3 years ago'  },
    { id: 'p11', subjectId: 's3-1', year: 2019, examType: 'midsem',   fileName: 'CS21001_MID_2019.pdf',   fileUrl: '#', fileSizeMb: 0.9, questionCount: 7,  parseStatus: 'done',       uploadedAt: '4 years ago'  },
    { id: 'p12', subjectId: 's3-1', year: 2019, examType: 'endsem',   fileName: 'CS21001_END_2019.pdf',   fileUrl: '#', fileSizeMb: 1.8, questionCount: 0,  parseStatus: 'pending',    uploadedAt: '4 years ago'  },
  ],
  's3-5': [
    { id: 'p13', subjectId: 's3-5', year: 2024, examType: 'midsem',   fileName: 'CS21004_MID_2024.pdf',   fileUrl: '#', fileSizeMb: 1.3, questionCount: 8,  parseStatus: 'done',    uploadedAt: '1 week ago'   },
    { id: 'p14', subjectId: 's3-5', year: 2024, examType: 'endsem',   fileName: 'CS21004_END_2024.pdf',   fileUrl: '#', fileSizeMb: 2.4, questionCount: 15, parseStatus: 'done',    uploadedAt: '1 week ago'   },
    { id: 'p15', subjectId: 's3-5', year: 2023, examType: 'endsem',   fileName: 'CS21004_END_2023.pdf',   fileUrl: '#', fileSizeMb: 2.2, questionCount: 13, parseStatus: 'done',    uploadedAt: '6 months ago' },
    { id: 'p16', subjectId: 's3-5', year: 2022, examType: 'endsem',   fileName: 'CS21004_END_2022.pdf',   fileUrl: '#', fileSizeMb: 1.9, questionCount: 11, parseStatus: 'done',    uploadedAt: '1 year ago'   },
  ],
  's2-2': [
    { id: 'p17', subjectId: 's2-2', year: 2024, examType: 'midsem',   fileName: 'CS10002_MID_2024.pdf',   fileUrl: '#', fileSizeMb: 1.1, questionCount: 7,  parseStatus: 'done',       uploadedAt: '5 days ago'   },
    { id: 'p18', subjectId: 's2-2', year: 2024, examType: 'endsem',   fileName: 'CS10002_END_2024.pdf',   fileUrl: '#', fileSizeMb: 2.0, questionCount: 12, parseStatus: 'done',       uploadedAt: '5 days ago'   },
    { id: 'p19', subjectId: 's2-2', year: 2023, examType: 'endsem',   fileName: 'CS10002_END_2023.pdf',   fileUrl: '#', fileSizeMb: 1.8, questionCount: 0,  parseStatus: 'processing', uploadedAt: '4 months ago' },
    { id: 'p20', subjectId: 's2-2', year: 2022, examType: 'endsem',   fileName: 'CS10002_END_2022.pdf',   fileUrl: '#', fileSizeMb: 1.6, questionCount: 10, parseStatus: 'done',       uploadedAt: '1 year ago'   },
  ],
  's4-1': [
    { id: 'p21', subjectId: 's4-1', year: 2024, examType: 'midsem',   fileName: 'CS21007_MID_2024.pdf',   fileUrl: '#', fileSizeMb: 1.2, questionCount: 8,  parseStatus: 'done',    uploadedAt: '3 days ago'   },
    { id: 'p22', subjectId: 's4-1', year: 2024, examType: 'endsem',   fileName: 'CS21007_END_2024.pdf',   fileUrl: '#', fileSizeMb: 2.2, questionCount: 14, parseStatus: 'done',    uploadedAt: '3 days ago'   },
    { id: 'p23', subjectId: 's4-1', year: 2023, examType: 'endsem',   fileName: 'CS21007_END_2023.pdf',   fileUrl: '#', fileSizeMb: 2.0, questionCount: 12, parseStatus: 'done',    uploadedAt: '5 months ago' },
    { id: 'p24', subjectId: 's4-1', year: 2023, examType: 'supplementary',fileName: 'CS21007_SUP_2023.pdf',   fileUrl: '#', fileSizeMb: 1.1, questionCount: 0,  parseStatus: 'failed',  uploadedAt: '5 months ago' },
  ],
}

export function getMockPapers(subjectId: string): IPaperRecord[] {
  return MOCK_PAPERS[subjectId] ?? []
}

export function getPaperById(subjectId: string, paperId: string): IPaperRecord | undefined {
  return MOCK_PAPERS[subjectId]?.find((p) => p.id === paperId)
}
