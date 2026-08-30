import { getSubjectQuestionsWithPaperMeta } from '@/lib/data/papers'
import { toQuestionRecord } from '@/lib/data/transforms'
import { PyqsClient } from './pyqs-client'

export default async function PYQsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const rawQuestions = await getSubjectQuestionsWithPaperMeta(id)
  
  const allQuestions = rawQuestions.map((q: any) => toQuestionRecord(q, q.paper))

  return <PyqsClient allQuestions={allQuestions} />
}
