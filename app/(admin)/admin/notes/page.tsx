'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import NoteUploadForm from '@/app/(admin)/_components/NoteUploadForm'
import NoteForm, { type NoteFormValues } from '@/app/(admin)/_components/NoteForm'
import { NoteTable, type NoteItem } from '@/app/(admin)/_components/NoteTable'

interface ApiResponse<T> {
    success: boolean
    data?: T
    error?: string
}

export default function AdminNotesPage() {
    const [notes, setNotes] = useState<NoteItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [editingNote, setEditingNote] = useState<NoteItem | null>(null)
    const [formOpen, setFormOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [deactivatingId, setDeactivatingId] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [contentTypeFilter, setContentTypeFilter] = useState('all')
    const [fileTypeFilter, setFileTypeFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')
    const [activeStatusFilter, setActiveStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

    const fetchNotes = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await fetch('/api/admin/notes')
            const result = (await response.json()) as ApiResponse<NoteItem[]>
            if (!response.ok || !result.success) {
                setError(result.error || 'Unable to load notes')
                setNotes([])
            } else {
                setNotes(result.data ?? [])
            }
        } catch {
            setError('Unable to load notes')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchNotes() }, [])

    const defaultFormValues: NoteFormValues = useMemo(() => ({
        title: editingNote?.title ?? '',
        chapter: editingNote?.chapter ?? '',
        content_type: editingNote?.content_type ?? 'teacher-material',
        file_type: editingNote?.file_type ?? 'pdf',
        status: editingNote?.status ?? 'approved',
        is_active: editingNote?.is_active ?? true,
    }), [editingNote])

    const filteredNotes = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()
        return notes.filter((note) => {
            const searchableText = [
                note.title,
                note.chapter,
                note.subject_id?.admin_name ?? '',
                note.content_type,
                note.file_type,
            ].join(' ').toLowerCase()

            return (
                (query === '' || searchableText.includes(query)) &&
                (contentTypeFilter === 'all' || note.content_type === contentTypeFilter) &&
                (fileTypeFilter === 'all' || note.file_type === fileTypeFilter) &&
                (statusFilter === 'all' || note.status === statusFilter) &&
                (activeStatusFilter === 'all' ||
                    (activeStatusFilter === 'active' ? note.is_active : !note.is_active))
            )
        })
    }, [notes, searchQuery, contentTypeFilter, fileTypeFilter, statusFilter, activeStatusFilter])

    const clearFilters = () => {
        setSearchQuery('')
        setContentTypeFilter('all')
        setFileTypeFilter('all')
        setStatusFilter('all')
        setActiveStatusFilter('all')
    }

    const openEditForm = (note: NoteItem) => {
        setEditingNote(note)
        setFormError(null)
        setFormOpen(true)
    }

    const handleCancel = () => {
        setFormOpen(false)
        setEditingNote(null)
        setFormError(null)
    }

    const handleFormSubmit = async (values: NoteFormValues) => {
        if (!editingNote) return
        setSubmitting(true)
        setFormError(null)
        try {
            const response = await fetch(`/api/admin/notes/${editingNote._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            })
            const result = await response.json()
            if (!response.ok || !result.success) {
                setFormError(result.error || 'Unable to update note')
                return
            }
            await fetchNotes()
            setFormOpen(false)
            setEditingNote(null)
        } catch {
            setFormError('Unable to update note')
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeactivate = async (note: NoteItem) => {
        if (!confirm(`Deactivate note "${note.title}"?`)) return
        setDeactivatingId(note._id)
        try {
            const response = await fetch(`/api/admin/notes/${note._id}`, { method: 'DELETE' })
            const result = await response.json()
            if (!response.ok || !result.success) {
                setError(result.error || 'Unable to deactivate note')
            } else {
                await fetchNotes()
            }
        } catch {
            setError('Unable to deactivate note')
        } finally {
            setDeactivatingId(null)
        }
    }

    const inputClass = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"

    return (
        <div className="min-h-full bg-background px-6 py-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-lg font-bold tracking-tight text-foreground">Note Management</h1>
                    <p className="text-xs text-muted-foreground">Upload, manage, and deactivate notes and PPTs.</p>
                </div>
                <Button onClick={fetchNotes}>Refresh Notes</Button>
            </div>

            <div className="space-y-6">
                <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-foreground">Upload notes</h2>
                        <p className="text-xs text-muted-foreground">Upload one file or multiple files as a grouped set.</p>
                    </div>
                    <NoteUploadForm />
                </div>

                {formOpen && editingNote && (
                    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                        <div className="mb-4">
                            <h2 className="text-sm font-semibold text-foreground">Edit note metadata</h2>
                            <p className="text-xs text-muted-foreground">Editing: {editingNote.title}</p>
                        </div>
                        <NoteForm
                            initialValues={defaultFormValues}
                            onSubmit={handleFormSubmit}
                            onCancel={handleCancel}
                            submitting={submitting}
                            error={formError ?? undefined}
                        />
                    </div>
                )}

                {loading && (
                    <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
                        Loading notes...
                    </div>
                )}

                {error && !loading && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <div className="space-y-4">
                        <div className="rounded-lg border border-border bg-card p-4">
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                                <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Search</span>
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                            placeholder="Title, subject, chapter..."
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Content Type</span>
                                        <select value={contentTypeFilter} onChange={e => setContentTypeFilter(e.target.value)} className={inputClass}>
                                            <option value="all">All</option>
                                            <option value="teacher-material">Teacher Material</option>
                                            <option value="student-handwritten">Student Handwritten</option>
                                            <option value="student-typed">Student Typed</option>
                                        </select>
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">File Type</span>
                                        <select value={fileTypeFilter} onChange={e => setFileTypeFilter(e.target.value)} className={inputClass}>
                                            <option value="all">All</option>
                                            <option value="pdf">PDF</option>
                                            <option value="ppt">PPT</option>
                                            <option value="pptx">PPTX</option>
                                        </select>
                                    </label>

                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Status</span>
                                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={inputClass}>
                                            <option value="all">All</option>
                                            <option value="approved">Approved</option>
                                            <option value="pending">Pending</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </label>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                    <label className="space-y-2 text-sm text-foreground">
                                        <span className="font-medium">Active Status</span>
                                        <select
                                            value={activeStatusFilter}
                                            onChange={e => setActiveStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                                            className={inputClass}
                                        >
                                            <option value="all">All</option>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </label>

                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="inline-flex items-center justify-center rounded-md border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground hover:bg-muted/80"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4 text-sm text-muted-foreground">
                                Showing {filteredNotes.length} of {notes.length} notes
                            </div>
                        </div>

                        <NoteTable
                            notes={filteredNotes}
                            onEdit={openEditForm}
                            onDeactivate={handleDeactivate}
                            deactivatingId={deactivatingId ?? undefined}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}