import { getNotesSetsForSubject, getNotesForSet } from '@/lib/data/notes'
import { toNotesSet, toNote } from '@/lib/data/transforms'
import { NotesClient } from './notes-client'

export default async function NotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { id } = await params
  const { setId } = await searchParams

  const rawSets = await getNotesSetsForSubject(id)
  const initialSets = rawSets.map(toNotesSet)

  const selectedSetId = typeof setId === 'string' ? setId : undefined

  let initialNotes: any[] = []
  if (selectedSetId) {
    const rawNotes = await getNotesForSet(selectedSetId)
    initialNotes = rawNotes.map(toNote)
  }

  return (
    <NotesClient
      initialSets={initialSets}
      initialNotes={initialNotes}
      selectedSetId={selectedSetId}
      subjectId={id}
    />
  )
}
