'use client'

import { Button } from '@/components/ui/button'

export interface NoteItem {
    _id: string
    title: string
    chapter: string
    content_type: string
    file_type: string
    subject_id: { _id: string; admin_name: string; display_name: string }
    semester_id: { _id: string; semester_number: number; branch: string; school: string }
    collection_id: string | null
    status: string
    is_active: boolean
    upvote_count: number
    file_url: string
    createdAt: string
}

interface NoteTableProps {
    notes: NoteItem[]
    onEdit: (note: NoteItem) => void
    onDeactivate: (note: NoteItem) => void
    deactivatingId?: string
}

export function NoteTable({ notes, onEdit, onDeactivate, deactivatingId }: NoteTableProps) {
    if (notes.length === 0) {
        return (
            <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
                No notes found.
            </div>
        )
    }

    return (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/40">
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Title</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Subject</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Semester</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Set</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Active</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Created At</th>
                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {notes.map((note) => (
                            <tr key={note._id} className="hover:bg-muted/20 transition-colors">
                                <td className="px-4 py-3 font-medium text-foreground max-w-[200px]">
                                    <div className="truncate">{note.title}</div>
                                    {note.chapter && (
                                        <div className="text-xs text-muted-foreground truncate">{note.chapter}</div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    {note.subject_id?.admin_name ?? '—'}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    {note.semester_id
                                        ? `${note.semester_id.branch} Sem ${note.semester_id.semester_number}`
                                        : '—'}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                    <div>{note.content_type}</div>
                                    <div className="text-xs uppercase">{note.file_type}</div>
                                </td>
                                <td className="px-4 py-3 text-muted-foreground text-xs">
                                    {note.collection_id
                                        ? <span className="rounded bg-primary/10 text-primary px-1.5 py-0.5">Grouped</span>
                                        : '—'}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-medium ${note.status === 'approved' ? 'text-green-500' : note.status === 'rejected' ? 'text-destructive' : 'text-yellow-500'}`}>
                                        {note.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-medium ${note.is_active ? 'text-green-500' : 'text-muted-foreground'}`}>
                                        {note.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-muted-foreground text-xs">
                                    {new Date(note.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-col gap-1">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onEdit(note)}
                                            className="h-7 text-xs"
                                        >
                                            Edit
                                        </Button>
                                        {note.is_active && (
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => onDeactivate(note)}
                                                disabled={deactivatingId === note._id}
                                                className="h-7 text-xs"
                                            >
                                                {deactivatingId === note._id ? '...' : 'Deactivate'}
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}