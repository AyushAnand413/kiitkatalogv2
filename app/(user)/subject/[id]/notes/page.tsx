'use client'

import { use, useEffect, useState } from 'react'
import { PenLine, BookOpen } from 'lucide-react'
import { NoteCard } from '@/components/notes/note-card'
import { cn } from '@/lib/utils'
import type { INote, NoteFileType } from '@/lib/types/notes'
import { fetchNotes } from '@/lib/api-client'

// ── NotesPage ─────────────────────────────────────────────────────────────────
// Community notes browser for a single subject — filter by file type,
// sorted by upvotes (highest first).
// Header and tabs are provided by the parent SubjectLayout.
// Data is mocked until GET /api/subjects/:id/materials is wired to MongoDB.

type FilterType = NoteFileType | 'ALL'
type SortOrder  = 'upvotes' | 'newest'

const FILTER_OPTIONS: { label: string; value: FilterType }[] = [
  { label: 'All',          value: 'ALL'         },
  { label: 'PDF',          value: 'PDF'         },
  { label: 'PPT / Slides', value: 'PPT'         },
  { label: 'Handwritten',  value: 'HANDWRITTEN' },
]

export default function NotesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }    = use(params)
  const [allNotes, setAllNotes] = useState<INote[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeFilter, setActiveFilter] = useState<FilterType>('ALL')
  const [sortOrder,    setSortOrder]    = useState<SortOrder>('upvotes')

  useEffect(() => {
    let alive = true
    setIsLoading(true)

    fetchNotes(id)
      .then((data) => {
        if (!alive) return
        setAllNotes(data)
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setAllNotes([])
        setError(error.message ?? 'Failed to load notes')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [id])

  const filtered = (activeFilter === 'ALL' ? allNotes : allNotes.filter((n) => n.fileType === activeFilter))
    .slice()
    .sort((a, b) => sortOrder === 'upvotes' ? b.upvotes - a.upvotes : 0)

  const counts: Record<FilterType, number> = {
    ALL:         allNotes.length,
    PDF:         allNotes.filter((n) => n.fileType === 'PDF').length,
    PPT:         allNotes.filter((n) => n.fileType === 'PPT').length,
    HANDWRITTEN: allNotes.filter((n) => n.fileType === 'HANDWRITTEN').length,
  }

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">

      {/* ── Section header + filter chips ────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Study Materials</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Community-uploaded notes sorted by upvotes.
          </p>
        </div>

        {/* Sort control */}
        <div className="flex items-center gap-1 rounded-md border border-border bg-muted/50 p-0.5">
          {(['upvotes', 'newest'] as SortOrder[]).map((s) => (
            <button
              key={s}
              onClick={() => setSortOrder(s)}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-medium transition-colors duration-75',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                sortOrder === s
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {s === 'upvotes' ? 'Most upvoted' : 'Newest'}
            </button>
          ))}
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setActiveFilter(value)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium',
                'transition-colors duration-75',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                activeFilter === value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
            >
              {label}
              <span className={cn(
                'rounded px-1 py-px text-[10px] font-semibold',
                activeFilter === value
                  ? 'bg-white/20 text-primary-foreground'
                  : 'bg-background text-muted-foreground'
              )}>
                {counts[value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Notes grid ───────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="rounded-lg border border-dashed border-border py-20 text-center text-sm text-muted-foreground">
          Loading notes...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-dashed border-border py-20 text-center text-sm text-destructive">
          {error}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      ) : (
        /* ── Empty state ─────────────────────────────────────────────────── */
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
          {activeFilter === 'ALL' ? (
            <>
              <BookOpen className="mb-3 size-8 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">No notes yet</p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Be the first to contribute notes for this subject.
              </p>
            </>
          ) : (
            <>
              <PenLine className="mb-3 size-8 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No {activeFilter.toLowerCase()} notes found
              </p>
              <button
                onClick={() => setActiveFilter('ALL')}
                className="mt-2 text-xs font-medium text-primary hover:underline"
              >
                View all types
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
