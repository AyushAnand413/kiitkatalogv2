'use client'

import dynamic from 'next/dynamic'

export const PaperViewerClient = dynamic(
  () => import('@/components/subject/paper-viewer').then((mod) => mod.PaperViewer),
  { ssr: false }
)
