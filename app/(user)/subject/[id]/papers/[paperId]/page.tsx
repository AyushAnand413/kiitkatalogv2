'use client'

import { use, useEffect, useState } from 'react'
import { FileText } from 'lucide-react'
import dynamic from 'next/dynamic'
import type { IPaperRecord } from '@/lib/types/papers'

const PaperViewer = dynamic(
  () => import('@/components/subject/paper-viewer').then((mod) => mod.PaperViewer),
  { ssr: false }
)
import type { IQuestion, ISolution } from '@/lib/types/questions'
import { fetchPaper } from '@/lib/api-client'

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
  const [paper, setPaper] = useState<IPaperRecord | null>(null)
  const [questions, setQuestions] = useState<IQuestion[]>([])
  const [solutions, setSolutions] = useState<Record<string, ISolution>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setIsLoading(true)

    fetchPaper(paperId)
      .then((data) => {
        if (!alive) return
        setPaper(data.paper)
        setQuestions(data.questions)
        setSolutions(data.solutions)
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setPaper(null)
        setQuestions([])
        setSolutions({})
        setError(error.message ?? 'Failed to load paper')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [paperId])

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Loading paper...</p>
      </div>
    )
  }

  if (!paper || error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">{error ?? 'Paper not found'}</p>
      </div>
    )
  }

  return (
    <PaperViewer
      paper={paper}
      subjectId={id}
      questions={questions}
      solutions={solutions}
    />
  )
}
