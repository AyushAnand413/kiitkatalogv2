import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Re-export from canonical type location so that files importing from
// '@/lib/utils' continue to work without changes.
export type { ExamType } from '@/lib/types/subjects'
export { EXAM_TYPE_LABELS, EXAM_TYPES } from '@/lib/types/subjects'