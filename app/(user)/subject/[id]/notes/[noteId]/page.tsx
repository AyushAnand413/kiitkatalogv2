import { FileText } from 'lucide-react'
import { getNote } from '@/lib/data/notes'
import { toNote } from '@/lib/data/transforms'
import { NoteViewerClient } from './note-viewer-client'
import { generateR2ReadUrl } from '@/lib/r2'

export default async function NoteViewerPage({
  params,
}: {
  params: Promise<{ id: string; noteId: string }>
}) {
  const { id, noteId } = await params
  
  const rawNote = await getNote(noteId)

  if (!rawNote) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-3 size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Document not found</p>
      </div>
    )
  }

  const note = toNote(rawNote)

  let pdfUrl = '#'
  if (note.r2StorageKey) {
    pdfUrl = await generateR2ReadUrl(note.r2StorageKey)
  } else if (note.fileUrl && note.fileUrl !== '#') {
    pdfUrl = note.fileUrl
  }

  return (
    <NoteViewerClient note={note} pdfUrl={pdfUrl} subjectId={id} />
  )
}
