import type { ISemesterDoc } from '@/lib/mock/semesters'
import type { ExamType, ISubjectCard } from '@/lib/mock/subjects'
import type { IPaperRecord, ParseStatus } from '@/lib/mock/papers'
import type { IQuestion, ISolution } from '@/lib/mock/questions'
import type { INote, NoteFileType } from '@/lib/mock/notes'

interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

interface ApiSemester {
  _id: string
  semester_number: number
  branch: string
  school: string
  subject_ids?: unknown[]
  is_active: boolean
}

interface ApiSubject {
  _id: string
  admin_name: string
  display_name: string
  description?: string
}

interface ApiPaper {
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

interface ApiQuestion {
  _id: string
  question_number: number
  body_md: string
  marks: number
  topics?: string[]
  solution_id?: string | null
}

interface ApiNote {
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

async function getData<T>(url: string): Promise<T> {
  const res = await fetch(url)
  const json = (await res.json()) as ApiResponse<T>

  if (!res.ok || !json.success || json.data === undefined) {
    throw new Error(json.message ?? `Request failed: ${url}`)
  }

  return json.data
}

function asId(value: unknown): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object' && '_id' in value) {
    return String((value as { _id: unknown })._id)
  }
  return String(value ?? '')
}

function formatYears(years: number[]): string {
  if (years.length === 0) return '—'
  const min = Math.min(...years)
  const max = Math.max(...years)
  return min === max ? String(min) : `${min}–${max}`
}

function uploadedAt(date?: string): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function toSemester(semester: ApiSemester): ISemesterDoc {
  return {
    _id: asId(semester._id),
    semester_number: semester.semester_number,
    branch: semester.branch,
    school: semester.school,
    is_active: semester.is_active,
    label: `S${semester.semester_number}`,
    subjectCount: semester.subject_ids?.length ?? 0,
    paperCount: 0,
  }
}

function toPaper(paper: ApiPaper): IPaperRecord {
  const code = paper.subject_code_on_paper || 'paper'
  const fileName = `${code}_${paper.exam_type}_${paper.year}.pdf`

  return {
    id: asId(paper._id),
    subjectId: asId(paper.subject_id),
    year: paper.year,
    examType: paper.exam_type,
    fileName,
    fileUrl: paper.original_file_url || '#',
    fileSizeMb: 0,
    questionCount: paper.question_ids?.length ?? 0,
    parseStatus: paper.parse_status,
    uploadedAt: uploadedAt(paper.createdAt),
  }
}

function toQuestion(question: ApiQuestion, paper: ApiPaper): IQuestion {
  return {
    id: asId(question._id),
    number: question.question_number,
    body: question.body_md,
    topics: question.topics ?? [],
    marks: question.marks,
    year: paper.year,
    examType: paper.exam_type,
    upvotes: 0,
    hasSolution: Boolean(question.solution_id),
  }
}

function toNote(note: ApiNote): INote {
  const fileType: NoteFileType =
    note.content_type === 'student-handwritten'
      ? 'HANDWRITTEN'
      : note.file_type === 'ppt' || note.file_type === 'pptx'
        ? 'PPT'
        : 'PDF'

  return {
    id: asId(note._id),
    title: note.title,
    description: note.chapter || note.content_type,
    fileType,
    fileUrl: note.file_url || note.drive_view_url || '#',
    subjectId: asId(note.subject_id),
    uploader: note.uploaded_by ? asId(note.uploaded_by) : 'Contributor',
    uploaderEmail: '',
    uploadedAt: uploadedAt(note.createdAt),
    upvotes: note.upvote_count ?? 0,
    isChapterWise: Boolean(note.chapter),
    tags: [note.chapter, note.content_type].filter(Boolean) as string[],
  }
}

export async function fetchSemesters(): Promise<ISemesterDoc[]> {
  const semesters = await getData<ApiSemester[]>('/api/semesters')
  console.log(semesters)
  return semesters.map(toSemester)
}

export async function fetchSubjectsForSemester(semesterId: string): Promise<ISubjectCard[]> {
  const subjects = await getData<ApiSubject[]>(`/api/semesters/${semesterId}/subjects`)

    console.log(subjects)
  return Promise.all(
    subjects.map(async (subject) => {
      const papers = await fetchPapers(subject._id)
      const years = papers.map((paper) => paper.year)
      const examTypes = [...new Set(papers.map((paper) => paper.examType))]

      return {
        id: asId(subject._id),
        code: subject.admin_name,
        name: subject.display_name,
        papers: papers.length,
        years: formatYears(years),
        examTypes,
      }
    })
  )
}

export async function fetchPapers(subjectId: string): Promise<IPaperRecord[]> {
  const papers = await getData<ApiPaper[]>(`/api/subjects/${subjectId}/papers`)
  return papers.map(toPaper)
}

export async function fetchPaper(paperId: string): Promise<{
  paper: IPaperRecord
  questions: IQuestion[]
  solutions: Record<string, ISolution>
}> {
  const paper = await getData<ApiPaper>(`/api/papers/${paperId}`)
  const questions = (paper.question_ids ?? []).map((question) => toQuestion(question, paper))

  return {
    paper: toPaper(paper),
    questions,
    solutions: {},
  }
}

export async function fetchSubjectQuestions(subjectId: string): Promise<IQuestion[]> {
  const papers = await getData<ApiPaper[]>(`/api/subjects/${subjectId}/papers`)
  const detailed = await Promise.all(
    papers.map((paper) => getData<ApiPaper>(`/api/papers/${asId(paper._id)}`))
  )

  return detailed.flatMap((paper) =>
    (paper.question_ids ?? []).map((question) => toQuestion(question, paper))
  )
}

export async function fetchNotes(subjectId: string): Promise<INote[]> {
  const notes = await getData<ApiNote[]>(`/api/subjects/${subjectId}/materials`)
  return notes.map(toNote)
}
