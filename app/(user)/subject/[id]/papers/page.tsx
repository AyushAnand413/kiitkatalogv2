import { PapersClient } from './papers-client'
import { getPapersForSubject } from '@/lib/data/papers'
import { toPaperRecord } from '@/lib/data/transforms'

export default async function PapersPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  try {
    const papers = await getPapersForSubject(id)
    const allPapers = papers.map(toPaperRecord)

    return <PapersClient allPapers={allPapers} subjectId={id} />
  } catch (error: any) {
    return (
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">
        <div className="rounded-lg border border-dashed border-border py-20 text-center text-sm text-destructive">
          Failed to load papers: {error.message ?? 'Unknown error'}
        </div>
      </div>
    )
  }
}
