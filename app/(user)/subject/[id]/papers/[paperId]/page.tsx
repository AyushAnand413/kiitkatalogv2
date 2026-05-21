'use client'

import { use } from 'react'
import { FileText } from 'lucide-react'
import { PaperViewer } from '@/components/subject/paper-viewer'
import { getPaperById } from '@/lib/mock/papers'
import { MOCK_QUESTIONS, MOCK_SOLUTIONS } from '@/lib/mock/questions'

// ── PaperViewerPage ───────────────────────────────────────────────────────────
// Full-page 3-panel viewer for a single question paper.
// Header + tab bar come from SubjectLayout; this page fills the remaining space.
// Replace mock helpers with real API calls when backend is wired.

export default function PaperViewerPage({
  params,
}: {
  params: Promise<{ id: string; paperId: string }>
}) {
  const { id, paperId } = use(params)
  const paper           = getPaperById(id, paperId)

  if (!paper) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Paper not found</p>
      </div>
    )
  }

  // Filter to only questions belonging to this paper (year + examType match)
  const allQuestions   = MOCK_QUESTIONS[id] ?? []
  const paperQuestions = allQuestions.filter(
    (q) => q.year === paper.year && q.examType === paper.examType
  )

  return (
    <PaperViewer
      paper={paper}
      subjectId={id}
      questions={paperQuestions}
      solutions={MOCK_SOLUTIONS}
    />
  )
}
