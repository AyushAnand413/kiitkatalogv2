import { FileText } from 'lucide-react'
import { isValidObjectId } from '@/lib/api-utils'
import { generateR2ReadUrl } from '@/lib/r2'
import type { ISolution } from '@/lib/types/questions'
import { PaperViewerClient } from './paper-viewer-client'
import { getPaperWithQuestions } from '@/lib/data/papers'
import { toPaperRecord, toQuestionRecord } from '@/lib/data/transforms'

export default async function PaperViewerPage({
  params,
}: {
  params: Promise<{ id: string; paperId: string }>
}) {
  const { id, paperId } = await params

  if (!isValidObjectId(paperId)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Invalid paper ID</p>
      </div>
    )
  }

  try {
    const { paper: paperDoc, questions: questionDocs } = await getPaperWithQuestions(paperId)

    if (!paperDoc) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
          <FileText className="mb-3 size-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">Paper not found</p>
        </div>
      )
    }

    const paper = toPaperRecord(paperDoc)
    const questions = questionDocs.map((q: any) => toQuestionRecord(q, paperDoc))
    const solutions: Record<string, ISolution> = {}

    // Generate R2 URL on the server
    if (paper.r2StorageKey) {
      paper.fileUrl = await generateR2ReadUrl(paper.r2StorageKey)
    }

    // Update question count
    paper.questionCount = questions.length

    return (
      <PaperViewerClient
        paper={paper}
        subjectId={id}
        questions={questions}
        solutions={solutions}
      />
    )
  } catch (error: any) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">
          {error.message ?? 'Failed to load paper'}
        </p>
      </div>
    )
  }
}
