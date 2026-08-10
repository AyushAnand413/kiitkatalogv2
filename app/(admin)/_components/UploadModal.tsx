'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────

interface Subject {
    _id: string
    admin_name: string
    display_name: string
    is_active?: boolean
}

interface Semester {
    _id: string
    semester_number: number
    branch: string
    school: string
}

interface NotesSetSummary {
    id: string
    subject_id: string
    subject_admin_name: string
    subject_display_name: string
    display_name: string
    note_count: number
}

interface FileEntry {
    title: string
    chapter: string
    file: File | null
    r2StorageKey: string
    file_url: string
}

interface UploadModalProps {
    onClose: () => void
    onUploaded: () => void
}

// ── Input styling ────────────────────────────────────────────────────────

const inputClass =
    'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-75'

const labelClass = 'space-y-1 text-sm text-foreground'

// ── Component ────────────────────────────────────────────────────────────

export default function UploadModal({ onClose, onUploaded }: UploadModalProps) {
    // ── Data ──────────────────────────────────────────────────────────────
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [allSets, setAllSets] = useState<NotesSetSummary[]>([])

    // ── Subject & semester ────────────────────────────────────────────────
    const [subjectId, setSubjectId] = useState('')
    const [resolvedSemesters, setResolvedSemesters] = useState<Semester[]>([])
    const [semesterId, setSemesterId] = useState('')
    const [semesterError, setSemesterError] = useState<string | null>(null)
    const [resolvingSemester, setResolvingSemester] = useState(false)

    // ── Add to existing vs create new ─────────────────────────────────────
    const [mode, setMode] = useState<'new' | 'existing'>('new')
    const [displayName, setDisplayName] = useState('')
    const [existingSetId, setExistingSetId] = useState('')
    const [filteredSets, setFilteredSets] = useState<NotesSetSummary[]>([])

    // ── File entries ──────────────────────────────────────────────────────
    const [contentType, setContentType] = useState('teacher-material')
    const [fileType, setFileType] = useState('pdf')
    const [fileEntries, setFileEntries] = useState<FileEntry[]>([
        { title: '', chapter: '', file: null, r2StorageKey: '', file_url: '' },
    ])

    // ── Status ────────────────────────────────────────────────────────────
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    // ── Load subjects + all sets on mount ─────────────────────────────────
    useEffect(() => {
        fetch('/api/admin/subjects')
            .then((r) => r.json())
            .then((d) => setSubjects(d.subjects ?? []))

        fetch('/api/admin/notes-sets')
            .then((r) => r.json())
            .then((d) => {
                if (d.success) setAllSets(d.data ?? [])
            })
    }, [])

    // ── Filter existing sets when subject changes ─────────────────────────
    useEffect(() => {
        if (!subjectId) {
            setFilteredSets([])
            return
        }
        setFilteredSets(allSets.filter((s) => s.subject_id === subjectId))
    }, [subjectId, allSets])

    // ── Resolve semesters when subject changes ────────────────────────────
    useEffect(() => {
        if (!subjectId) {
            setResolvedSemesters([])
            setSemesterId('')
            setSemesterError(null)
            return
        }

        setResolvingSemester(true)
        setSemesterError(null)
        setSemesterId('')

        fetch(`/api/admin/subjects/${subjectId}/semesters`)
            .then((r) => r.json())
            .then((result) => {
                if (!result.success || !result.semesters) {
                    setSemesterError('Failed to load semesters')
                    setResolvedSemesters([])
                    return
                }

                const sems = result.semesters as Semester[]
                setResolvedSemesters(sems)

                if (sems.length === 0) {
                    setSemesterError('This subject is not assigned to any active semester.')
                } else if (sems.length === 1) {
                    setSemesterId(sems[0]._id)
                }
                // 2+ — user picks from dropdown; semesterId stays empty
            })
            .catch(() => setSemesterError('Network error'))
            .finally(() => setResolvingSemester(false))
    }, [subjectId])

    // ── File entry helpers ────────────────────────────────────────────────
    const addFileEntry = () => {
        setFileEntries((prev) => [
            ...prev,
            { title: '', chapter: '', file: null, r2StorageKey: '', file_url: '' },
        ])
    }

    const removeFileEntry = (index: number) => {
        setFileEntries((prev) => prev.filter((_, i) => i !== index))
    }

    const handleMultipleFiles = (files: FileList) => {
        const newEntries = Array.from(files).map((file) => ({
            title: file.name.replace(/\.[^/.]+$/, ''),
            chapter: '',
            file,
            r2StorageKey: '',
            file_url: '',
        }))
        setFileEntries(newEntries)
    }

    const updateEntry = (index: number, field: keyof FileEntry, value: any) => {
        setFileEntries((prev) =>
            prev.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry))
        )
    }

    // ── Upload to R2 ──────────────────────────────────────────────────────
    const uploadToR2 = async (file: File, index: number) => {
        const selectedSubject = subjects.find((s) => s._id === subjectId)
        const subjectCode = selectedSubject?.admin_name ?? subjectId
        const prefix = `notes_${subjectCode}_${contentType}_${index + 1}`

        const urlRes = await fetch('/api/admin/upload/generate-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ keyname_prefix: prefix, folder: 'notes' }),
        })
        if (!urlRes.ok) throw new Error('Failed to generate upload URL')
        const { presignedUrl, s3Key } = await urlRes.json()

        const uploadRes = await fetch(presignedUrl, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': 'application/pdf' },
        })
        if (!uploadRes.ok) throw new Error(`R2 upload failed: ${uploadRes.status}`)

        return { r2StorageKey: s3Key, file_url: '' }
    }

    // ── Submit ────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        setError(null)
        setSuccess(null)

        // ── Validation ────────────────────────────────────────────────────
        if (!subjectId) {
            setError('Please select a subject.')
            return
        }

        if (resolvedSemesters.length === 0) {
            setError('This subject is not assigned to any active semester.')
            return
        }

        if (resolvedSemesters.length > 1 && !semesterId) {
            setError('Please select a semester.')
            return
        }

        if (mode === 'new' && !displayName.trim()) {
            setError('Please enter a display name for the new set.')
            return
        }

        if (mode === 'existing' && !existingSetId) {
            setError('Please select an existing set.')
            return
        }

        const invalid = fileEntries.some((e) => !e.title || !e.file)
        if (invalid) {
            setError('Every entry needs a title and a file.')
            return
        }

        // ── Upload files ──────────────────────────────────────────────────
        setUploading(true)
        try {
            const uploaded = await Promise.all(
                fileEntries.map(async (entry, index) => {
                    const { r2StorageKey, file_url } = await uploadToR2(entry.file!, index)
                    return {
                        title: entry.title,
                        chapter: entry.chapter,
                        file_type: fileType,
                        r2StorageKey,
                        file_url,
                    }
                })
            )

            // ── POST to notes API ─────────────────────────────────────────
            const payload: Record<string, any> = {
                subjectId,
                content_type: contentType,
                notes: uploaded,
            }

            // Single semester — auto-set
            if (resolvedSemesters.length === 1) {
                payload.semesterId = resolvedSemesters[0]._id
            } else {
                payload.semesterId = semesterId
            }

            if (mode === 'existing') {
                payload.notes_set_id = existingSetId
            } else {
                payload.display_name = displayName.trim()
            }

            const res = await fetch('/api/admin/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            const result = await res.json()
            if (!res.ok || !result.success) {
                setError(result.error || 'Upload failed')
                return
            }

            setSuccess(`${uploaded.length} note(s) uploaded successfully.`)
            // Auto-close after a brief delay
            setTimeout(() => {
                onUploaded()
                onClose()
            }, 1200)
        } catch (err) {
            setError('Upload failed — please try again.')
        } finally {
            setUploading(false)
        }
    }

    const allFilesSelected = fileEntries.every((e) => e.file !== null)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div
                className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-card shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                {/* ── Header ──────────────────────────────────────────────── */}
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-foreground">
                            Upload Notes
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Upload one or multiple files as a notes set
                        </p>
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
                    {/* Subject */}
                    <label className={labelClass}>
                        <span className="font-medium">
                            Subject <span className="text-destructive">*</span>
                        </span>
                        <select
                            value={subjectId}
                            onChange={(e) => {
                                setSubjectId(e.target.value)
                                setExistingSetId('')
                            }}
                            className={inputClass}
                        >
                            <option value="">Select a subject</option>
                            {subjects.map((s) => (
                                <option key={s._id} value={s._id}>
                                    {s.admin_name} ({s.display_name})
                                </option>
                            ))}
                        </select>
                    </label>

                    {/* Semester — conditional */}
                    {subjectId && resolvingSemester && (
                        <div className="text-xs text-muted-foreground py-1">
                            Loading semester info...
                        </div>
                    )}

                    {subjectId && !resolvingSemester && resolvedSemesters.length > 1 && (
                        <label className={labelClass}>
                            <span className="font-medium">
                                Semester <span className="text-destructive">*</span>
                            </span>
                            <select
                                value={semesterId}
                                onChange={(e) => setSemesterId(e.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select a semester</option>
                                {resolvedSemesters.map((s) => (
                                    <option key={s._id} value={s._id}>
                                        {s.branch} Sem {s.semester_number} ({s.school})
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}

                    {semesterError && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                            {semesterError}
                        </div>
                    )}

                    {/* Subject has no semesters — disable submit */}
                    {subjectId && !resolvingSemester && resolvedSemesters.length === 0 && semesterError && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                            {semesterError}
                        </div>
                    )}

                    {/* Group mode toggle — only when subject has valid semesters */}
                    {subjectId && resolvedSemesters.length > 0 && !resolvingSemester && (
                        <div className="space-y-3">
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setMode('new')}
                                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-75 ${
                                        mode === 'new'
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Create new set
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode('existing')}
                                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-75 ${
                                        mode === 'existing'
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Add to existing set
                                </button>
                            </div>

                            {mode === 'new' && (
                                <label className={labelClass}>
                                    <span className="font-medium">
                                        Set Display Name <span className="text-destructive">*</span>
                                    </span>
                                    <input
                                        type="text"
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        placeholder="e.g. Unit 3 — Search Algorithms"
                                        className={inputClass}
                                    />
                                </label>
                            )}

                            {mode === 'existing' && (
                                <label className={labelClass}>
                                    <span className="font-medium">
                                        Existing Set <span className="text-destructive">*</span>
                                    </span>
                                    {filteredSets.length === 0 ? (
                                        <div className="text-xs text-muted-foreground py-1">
                                            No existing sets for this subject. Create a new set instead.
                                        </div>
                                    ) : (
                                        <select
                                            value={existingSetId}
                                            onChange={(e) => setExistingSetId(e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="">Select a set</option>
                                            {filteredSets.map((s) => (
                                                <option key={s.id} value={s.id}>
                                                    {s.display_name} ({s.note_count} notes)
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </label>
                            )}
                        </div>
                    )}

                    {/* Content type + file type */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                            <span className="font-medium">Content Type</span>
                            <select
                                value={contentType}
                                onChange={(e) => setContentType(e.target.value)}
                                className={inputClass}
                            >
                                <option value="teacher-material">Teacher Material</option>
                                <option value="student-handwritten">Student Handwritten</option>
                                <option value="student-typed">Student Typed</option>
                            </select>
                        </label>

                        <label className={labelClass}>
                            <span className="font-medium">File Type</span>
                            <select
                                value={fileType}
                                onChange={(e) => setFileType(e.target.value)}
                                className={inputClass}
                            >
                                <option value="pdf">PDF</option>
                                <option value="ppt">PPT</option>
                                <option value="pptx">PPTX</option>
                            </select>
                        </label>
                    </div>

                    {/* File entries */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-foreground">
                                Files ({fileEntries.length})
                            </span>
                            <button
                                type="button"
                                onClick={addFileEntry}
                                className="text-xs text-primary hover:underline"
                            >
                                + Add another file
                            </button>
                        </div>

                        {!allFilesSelected && (
                            <div className="rounded-md border border-dashed border-border bg-muted/20 p-4">
                                <label className="cursor-pointer flex flex-col items-center gap-1 py-2">
                                    <span className="text-sm text-primary hover:underline">
                                        Click to select one or more files
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        Selecting multiple files auto-creates one entry per file
                                    </span>
                                    <input
                                        type="file"
                                        accept=".pdf,.ppt,.pptx"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files?.length) handleMultipleFiles(e.target.files)
                                        }}
                                    />
                                </label>
                            </div>
                        )}

                        {fileEntries.map((entry, index) => (
                            <div
                                key={index}
                                className="rounded-md border border-border bg-muted/30 p-3 space-y-3"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-muted-foreground">
                                        File {index + 1}
                                    </span>
                                    {fileEntries.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeFileEntry(index)}
                                            className="text-xs text-destructive hover:underline"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <label className={labelClass}>
                                        <span className="font-medium">
                                            Title <span className="text-destructive">*</span>
                                        </span>
                                        <input
                                            type="text"
                                            value={entry.title}
                                            onChange={(e) => updateEntry(index, 'title', e.target.value)}
                                            placeholder="e.g. Unit 3 Notes"
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className={labelClass}>
                                        <span className="font-medium">Chapter / Unit</span>
                                        <input
                                            type="text"
                                            value={entry.chapter}
                                            onChange={(e) => updateEntry(index, 'chapter', e.target.value)}
                                            placeholder="e.g. Unit 3 — Search Algorithms"
                                            className={inputClass}
                                        />
                                    </label>
                                </div>

                                <div className={labelClass}>
                                    <span className="font-medium">
                                        File <span className="text-destructive">*</span>
                                    </span>
                                    {entry.file ? (
                                        <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm">
                                            <span className="truncate text-green-500">
                                                ✓ {entry.file.name}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setFileEntries((prev) =>
                                                        prev.map((e, i) =>
                                                            i === index ? { ...e, file: null } : e
                                                        )
                                                    )
                                                }
                                                className="ml-2 text-xs text-destructive hover:underline shrink-0"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                    ) : (
                                        <input
                                            type="file"
                                            accept=".pdf,.ppt,.pptx"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] ?? null
                                                if (file) {
                                                    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '')
                                                    setFileEntries((prev) =>
                                                        prev.map((entry, i) =>
                                                            i === index
                                                                ? {
                                                                      ...entry,
                                                                      file,
                                                                      title: entry.title || nameWithoutExt,
                                                                  }
                                                                : entry
                                                        )
                                                    )
                                                }
                                            }}
                                            className={inputClass}
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Error / success */}
                    {error && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-600">
                            {success}
                        </div>
                    )}
                </div>

                {/* ── Footer ──────────────────────────────────────────────── */}
                <div className="border-t border-border px-6 py-4 flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose} disabled={uploading}>
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={
                            uploading ||
                            !subjectId ||
                            (resolvedSemesters.length > 1 && !semesterId) ||
                            resolvedSemesters.length === 0 ||
                            (mode === 'new' && !displayName.trim()) ||
                            (mode === 'existing' && !existingSetId) ||
                            fileEntries.some((e) => !e.title || !e.file)
                        }
                    >
                        {uploading
                            ? 'Uploading...'
                            : `Upload ${fileEntries.length > 1 ? `${fileEntries.length} files` : 'note'}`}
                    </Button>
                </div>
            </div>
        </div>
    )
}