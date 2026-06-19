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
  r2StorageKey : string | undefined
}

export type NoteFileType = 'PDF' | 'PPT' | 'HANDWRITTEN'

export interface INote {
  id: string
  title: string
  description: string
  fileType: NoteFileType
  fileUrl: string           // Cloudflare R2 public URL (mock)
  subjectId: string
  uploader: string
  uploaderEmail: string
  uploadedAt: string
  upvotes: number
  isChapterWise: boolean
  unit?: number
  tags: string[]
}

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


export interface ISemesterDoc {
  _id:             string    // mock ObjectId (production: real MongoDB ObjectId)
  semester_number: number    // 1–10, what students call '4th sem'
  branch:          string    // 'CSE', 'IT', 'ECE', 'MECH' … always uppercase
  school:          string    // 'SCSE', 'ENTC', 'MECH', 'CIVIL', 'EE' … always uppercase
  is_active:       boolean   // soft delete — inactive semesters are never shown

  // ── UI helper fields — computed server-side in production ─────────────────
  // (derived from subject_ids[].length and Paper aggregate in real API response)
  label:        string   // e.g. 'S4' — derived from semester_number for display
  subjectCount: number   // subject_ids[].length
  paperCount:   number   // aggregated from Paper collection
}


export type ExamType = 'midsem' | 'makeup-midsem' | 'endsem' | 'supplementary' | 'quiz' | 'other'

export const EXAM_TYPES: ExamType[] = ['midsem', 'makeup-midsem', 'endsem', 'supplementary', 'quiz', 'other']

export interface ISubjectCard {
  id: string
  code: string
  name: string
  papers: number
  years: string
  examTypes: ExamType[]
  trending?: boolean
}


export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

export interface ApiSemester {
  _id: string
  semester_number: number
  branch: string
  school: string
  subject_ids?: unknown[]
  is_active: boolean
}

export interface ApiSubject {
  _id: string
  admin_name: string
  display_name: string
  description?: string
}

export interface ApiPaper {
  _id: string
  subject_id: string | ApiSubject
  subject_name_on_paper?: string
  subject_code_on_paper?: string
  year: number
  exam_type: ExamType
  parse_status: ParseStatus
  original_file_url?: string
  r2StorageKey?: string
  thumbnail_url?: string
  question_ids?: ApiQuestion[]
  createdAt?: string
}

export interface ApiQuestion {
  _id: string
  question_number: number
  body_md: string
  marks: number
  topics?: string[]
  solution_id?: string | null
}

export interface ApiNote {
  _id: string
  subject_id: string
  content_type: 'teacher-material' | 'student-handwritten' | 'student-typed'
  file_type: 'pdf' | 'ppt' | 'pptx'
  title: string
  chapter?: string
  drive_view_url?: string
  file_url?: string
  upvote_count?: number
  uploaded_by?: unknown
  createdAt?: string
}