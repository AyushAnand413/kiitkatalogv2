'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────

interface NoteDetail {
    _id: string
    title: string
    chapter: string
    content_type: string
    file_type: string
    file_url: string
    r2StorageKey: string
    upvote_count: number
    status: string
    is_active: boolean
    createdAt: string
    updatedAt: string
}

interface NotesSetDetail {
    _id: string
    subject_id: { _id: string; admin_name: string; display_name: string }
    semester_id: { _id: string; semester_number: number; branch: string; school: string }
    notes: NoteDetail[]
    display_name: string
}

interface EditModalProps {
    setId: string | null
    onClose: () => void
    onSaved: () => void
}

// ── Allowed edit fields (mirrors the PATCH whitelist) ────────────────────

const EDITABLE_FIELDS = [
    'title',
    'chapter',
    'content_type',
    'file_type',
    'file_url',
    'r2StorageKey',
    'status',
    'is_active',
    'drive_file_id',
    'drive_view_url',
] as const

// ── Input styling ────────────────────────────────────────────────────────

const inputClass =
    'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-75'

// ── Component ────────────────────────────────────────────────────────────

export default function EditModal({ setId, onClose, onSaved }: EditModalProps) {
    const [setData, setSetData] = useState<NotesSetDetail | null>(null)
    const [loading, setLoading] = useState(false)
    const [fetchError, setFetchError] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)

    // ── Set-level state (display_name rename) ───────────────────────────
    const [setNameDraft, setSetNameDraft] = useState('')
    const [setNameDirty, setSetNameDirty] = useState(false)

    // Track changed fields per note: Map<noteId, Set<fieldName>>
    // When a field is touched, mark it as dirty. On save, only PATCH dirty fields.
    const [dirtyFields, setDirtyFields] = useState<Map<string, Set<string>>>(new Map())
    // Store the current form values per note
    const [formValues, setFormValues] = useState<Map<string, Record<string, any>>>(new Map())

    // ── Fetch set data on mount ────────────────────────────────────────────
    useEffect(() => {
        if (!setId) return

        setLoading(true)
        setFetchError(null)
        setSetNameDraft('')
        setSetNameDirty(false)
        setDirtyFields(new Map())
        setFormValues(new Map())

        fetch(`/api/admin/notes-sets/${setId}`)
            .then((r) => r.json())
            .then((result) => {
                if (!result.success || !result.data) {
                    setFetchError(result.error || 'Failed to load set')
                    return
                }
                const data = result.data as NotesSetDetail
                setSetData(data)
                setSetNameDraft(data.display_name)
                setSetNameDirty(false)

                // Initialise form values from fetched data
                const initialValues = new Map<string, Record<string, any>>()
                for (const note of data.notes) {
                    initialValues.set(note._id, {
                        title: note.title,
                        chapter: note.chapter,
                        content_type: note.content_type,
                        file_type: note.file_type,
                        file_url: note.file_url,
                        r2StorageKey: note.r2StorageKey,
                        status: note.status,
                        is_active: note.is_active,
                        drive_file_id: '',
                        drive_view_url: '',
                    })
                }
                setFormValues(initialValues)
            })
            .catch(() => setFetchError('Network error'))
            .finally(() => setLoading(false))
    }, [setId])

    // ── Mark a field as changed ────────────────────────────────────────────
    const updateNoteField = useCallback(
        (noteId: string, field: string, value: any) => {
            setFormValues((prev) => {
                const next = new Map(prev)
                const current = { ...(next.get(noteId) || {}) }
                current[field] = value
                next.set(noteId, current)
                return next
            })

            setDirtyFields((prev) => {
                const next = new Map(prev)
                const dirty = new Set(next.get(noteId) || [])
                dirty.add(field)
                next.set(noteId, dirty)
                return next
            })
        },
        []
    )

    // ── Save ───────────────────────────────────────────────────────────────
    const handleSave = async () => {
        if (!setId) return

        setSaving(true)
        setSaveError(null)

        // Build the payload — includes optional display_name and/or per-note updates
        const payload: Record<string, any> = {}

        // Set-level rename
        const trimmedName = setNameDraft.trim()
        if (setNameDirty && trimmedName && setData && trimmedName !== setData.display_name) {
            payload.display_name = trimmedName
        }

        // Per-note updates: only notes with dirty fields
        const updates: Array<{ note_id: string; fields_to_update: Record<string, any> }> = []

        for (const [noteId, dirty] of dirtyFields.entries()) {
            if (dirty.size === 0) continue

            const values = formValues.get(noteId)
            if (!values) continue

            const fields_to_update: Record<string, any> = {}
            for (const field of dirty) {
                // Only include fields that are in the editable whitelist
                if ((EDITABLE_FIELDS as readonly string[]).includes(field)) {
                    fields_to_update[field] = values[field]
                }
            }

            if (Object.keys(fields_to_update).length > 0) {
                updates.push({ note_id: noteId, fields_to_update })
            }
        }

        if (updates.length > 0) {
            payload.updates = updates
        }

        // Nothing to save
        if (Object.keys(payload).length === 0) {
            setSaving(false)
            onClose()
            return
        }

        try {
            const res = await fetch(`/api/admin/notes-sets/${setId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
            const result = await res.json()
            if (!result.success) {
                setSaveError(result.error || 'Failed to save changes')
                return
            }
            onSaved()
            onClose()
        } catch {
            setSaveError('Network error while saving')
        } finally {
            setSaving(false)
        }
    }

    // ── Close via button only — backdrop click does nothing ────────────────
    if (!setId) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div
                className="relative flex max-h-[85vh] w-full max-w-3xl flex-col rounded-lg border border-border bg-card shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                {/* ── Header ──────────────────────────────────────────────── */}
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-foreground">
                            Edit Notes Set
                        </h2>
                        {setData && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {setData.subject_id?.admin_name ?? '—'} &middot; {setData.display_name} &middot; {setData.notes.length} note(s)
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground"
                        aria-label="Close"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* ── Body ────────────────────────────────────────────────── */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                    {loading && (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            Loading set data...
                        </div>
                    )}

                    {fetchError && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                            {fetchError}
                        </div>
                    )}

                    {/* ── Set rename field ───────────────────────────────── */}
                    {setData && !loading && (
                        <label className="space-y-1 text-sm text-foreground">
                            <span className="font-medium">Set Name</span>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={setNameDraft}
                                    onChange={(e) => {
                                        setSetNameDraft(e.target.value)
                                        setSetNameDirty(true)
                                    }}
                                    className={inputClass}
                                    placeholder="Set display name"
                                />
                                {setNameDirty && (
                                    <span className="text-[10px] text-primary font-medium self-center shrink-0">
                                        Edited
                                    </span>
                                )}
                            </div>
                            {setNameDirty && !setNameDraft.trim() && (
                                <p className="text-xs text-destructive mt-0.5">Name cannot be empty.</p>
                            )}
                        </label>
                    )}

                    {setData && !loading && setData.notes.map((note) => {
                        const values = formValues.get(note._id)
                        if (!values) return null

                        return (
                            <div
                                key={note._id}
                                className="rounded-md border border-border bg-muted/20 p-4 space-y-3"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-foreground uppercase tracking-wide">
                                        {note.title}
                                    </span>
                                    {dirtyFields.get(note._id)?.size ? (
                                        <span className="text-[10px] text-primary font-medium">
                                            {dirtyFields.get(note._id)!.size} field(s) changed
                                        </span>
                                    ) : null}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {/* Title */}
                                    <label className="space-y-1 text-sm text-foreground">
                                        <span className="font-medium">Title</span>
                                        <input
                                            type="text"
                                            value={values.title || ''}
                                            onChange={(e) => updateNoteField(note._id, 'title', e.target.value)}
                                            className={inputClass}
                                        />
                                    </label>

                                    {/* Chapter */}
                                    <label className="space-y-1 text-sm text-foreground">
                                        <span className="font-medium">Chapter / Unit</span>
                                        <input
                                            type="text"
                                            value={values.chapter || ''}
                                            onChange={(e) => updateNoteField(note._id, 'chapter', e.target.value)}
                                            className={inputClass}
                                        />
                                    </label>

                                    {/* Content Type */}
                                    <label className="space-y-1 text-sm text-foreground">
                                        <span className="font-medium">Content Type</span>
                                        <select
                                            value={values.content_type || 'teacher-material'}
                                            onChange={(e) => updateNoteField(note._id, 'content_type', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="teacher-material">Teacher Material</option>
                                            <option value="student-handwritten">Student Handwritten</option>
                                            <option value="student-typed">Student Typed</option>
                                        </select>
                                    </label>

                                    {/* File Type */}
                                    <label className="space-y-1 text-sm text-foreground">
                                        <span className="font-medium">File Type</span>
                                        <select
                                            value={values.file_type || 'pdf'}
                                            onChange={(e) => updateNoteField(note._id, 'file_type', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="pdf">PDF</option>
                                            <option value="ppt">PPT</option>
                                            <option value="pptx">PPTX</option>
                                        </select>
                                    </label>

                                    {/* Status */}
                                    <label className="space-y-1 text-sm text-foreground">
                                        <span className="font-medium">Status</span>
                                        <select
                                            value={values.status || 'approved'}
                                            onChange={(e) => updateNoteField(note._id, 'status', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="approved">Approved</option>
                                            <option value="pending">Pending</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </label>

                                    {/* Active checkbox */}
                                    <label className="flex items-center gap-2 text-sm text-foreground pt-5">
                                        <input
                                            type="checkbox"
                                            checked={!!values.is_active}
                                            onChange={(e) => updateNoteField(note._id, 'is_active', e.target.checked)}
                                            className="rounded border-border"
                                        />
                                        <span className="font-medium">Active</span>
                                    </label>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* ── Footer ──────────────────────────────────────────────── */}
                <div className="border-t border-border px-6 py-4 flex items-center justify-between">
                    <div>
                        {saveError && (
                            <p className="text-sm text-destructive">{saveError}</p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSave} disabled={saving || loading}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}