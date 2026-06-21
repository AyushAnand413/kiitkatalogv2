export type ExamType = 'midsem' | 'makeup-midsem' | 'endsem' | 'supplementary' | 'quiz' | 'other'

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  midsem:        'midsem',
  'makeup-midsem': 'makeup',
  endsem:        'endsem',
  supplementary: 'SUPPLE',
  quiz:          'QUIZ',
  other:         'OTHER',
}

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

export interface ISubjectMeta {
  code: string
  name: string
  semester: number
  totalPapers: number
  totalQuestions: number
  years: string
}