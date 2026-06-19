import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ExamType =
  | 'midsem'
  | 'makeup-midsem'
  | 'endsem'
  | 'supplementary'
  | 'quiz'
  | 'other'

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  midsem:            'midsem',
  'makeup-midsem':   'makeup',
  endsem:            'endsem',
  supplementary:     'SUPPLE',
  quiz:              'QUIZ',
  other:             'other',
}

export const EXAM_TYPES: ExamType[] = [
  'midsem', 'makeup-midsem', 'endsem', 'supplementary', 'quiz', 'other'
]