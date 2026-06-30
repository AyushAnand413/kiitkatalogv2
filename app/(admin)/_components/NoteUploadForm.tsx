'use client'

import { useEffect, useState } from 'react'

interface Subject {
    _id: string
    admin_name: string
    display_name: string
}

interface Semester {
    _id: string
    semester_number: number
    branch: string
    school: string
}

interface NoteFileEntry {
    title: string
    chapter: string
    file: File | null
    r2StorageKey: string
    file_url: string
}

export default function NoteUploadForm() {
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [semesters, setSemesters] = useState<Semester[]>([])
    const [subjectId, setSubjectId] = useState('')
    const [semesterId, setSemesterId] = useState('')
    const [contentType, setContentType] = useState<string>('teacher-material')
    const [fileType, setFileType] = useState<string>('pdf')
    const [fileEntries, setFileEntries] = useState<NoteFileEntry[]>([
        { title: '', chapter: '', file: null, r2StorageKey: '', file_url: '' }
    ])
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    useEffect(() => {
        fetch('/api/admin/subjects').then(r => r.json()).then(d => setSubjects(d.subjects ?? []))
        fetch('/api/admin/semesters').then(r => r.json()).then(d => setSemesters(d.semesters ?? []))
    }, [])

    const addFileEntry = () => {
        setFileEntries(prev => [
            ...prev,
            { title: '', chapter: '', file: null, r2StorageKey: '', file_url: '' }
        ])
    }

    const removeFileEntry = (index: number) => {
        setFileEntries(prev => prev.filter((_, i) => i !== index))
    }

    const handleMultipleFiles = (files: FileList) => {
        const newEntries = Array.from(files).map(file => ({
            title: file.name.replace(/\.[^/.]+$/, ''),
            chapter: '',
            file,
            r2StorageKey: '',
            file_url: '',
        }))
        setFileEntries(newEntries)
    }

    const updateEntry = (index: number, field: keyof NoteFileEntry, value: any) => {
        setFileEntries(prev => prev.map((entry, i) => i === index ? { ...entry, [field]: value } : entry))
    }

    const uploadToR2 = async (file: File, index: number): Promise<{ r2StorageKey: string; file_url: string }> => {
        const selectedSubject = subjects.find(s => s._id === subjectId)
        const subjectCode = selectedSubject?.admin_name ?? subjectId // fallback to id if not found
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
    const handleSubmit = async () => {
        setError(null)
        setSuccess(null)

        if (!subjectId || !semesterId) {
            setError('Select a subject and semester')
            return
        }

        const invalid = fileEntries.some(e => !e.title || !e.file)
        if (invalid) {
            setError('Every entry needs a title and a file')
            return
        }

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

            const res = await fetch('/api/admin/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjectId,
                    semesterId,
                    content_type: contentType,
                    notes: uploaded,
                }),
            })

            const result = await res.json()
            if (!res.ok || !result.success) {
                setError(result.error || 'Upload failed')
                return
            }

            setSuccess(`${uploaded.length} note(s) uploaded successfully`)
            setFileEntries([{ title: '', chapter: '', file: null, r2StorageKey: '', file_url: '' }])
            setSubjectId('')
            setSemesterId('')
        } catch (err) {
            setError('Upload failed')
        } finally {
            setUploading(false)
        }
    }

    const inputClass = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
    const labelClass = "space-y-1 text-sm text-foreground"

    const allFilesSelected = fileEntries.every(e => e.file !== null)

    return (
        <div className="space-y-4">
            {/* Subject + Semester */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={labelClass}>
                    <span className="font-medium">Subject <span className="text-destructive">*</span></span>
                    <select value={subjectId} onChange={e => setSubjectId(e.target.value)} className={inputClass}>
                        <option value="">Select a subject</option>
                        {subjects.map(s => (
                            <option key={s._id} value={s._id}>{s.admin_name}</option>
                        ))}
                    </select>
                </label>

                <label className={labelClass}>
                    <span className="font-medium">Semester <span className="text-destructive">*</span></span>
                    <select value={semesterId} onChange={e => setSemesterId(e.target.value)} className={inputClass}>
                        <option value="">Select a semester</option>
                        {semesters.map(s => (
                            <option key={s._id} value={s._id}>
                                {s.branch} Sem {s.semester_number} ({s.school})
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {/* Content type + file type */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={labelClass}>
                    <span className="font-medium">Content Type <span className="text-destructive">*</span></span>
                    <select value={contentType} onChange={e => setContentType(e.target.value)} className={inputClass}>
                        <option value="teacher-material">Teacher Material</option>
                        <option value="student-handwritten">Student Handwritten</option>
                        <option value="student-typed">Student Typed</option>
                    </select>
                </label>

                <label className={labelClass}>
                    <span className="font-medium">File Type <span className="text-destructive">*</span></span>
                    <select value={fileType} onChange={e => setFileType(e.target.value)} className={inputClass}>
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
                        Files ({fileEntries.length}){fileEntries.length > 1 && (
                            <span className="text-xs text-muted-foreground ml-1">— will be grouped as one set</span>
                        )}
                    </span>
                    <button type="button" onClick={addFileEntry} className="text-xs text-primary hover:underline">
                        + Add another file
                    </button>
                </div>

                {/* Drop zone — only show when no files selected yet */}
                {!allFilesSelected && (
                    <div className="rounded-md border border-dashed border-border bg-muted/20 p-4">
                        <label className="cursor-pointer flex flex-col items-center gap-1 py-2">
                            <span className="text-sm text-primary hover:underline">Click to select one or more files</span>
                            <span className="text-xs text-muted-foreground">Selecting multiple files auto-creates one entry per file</span>
                            <input
                                type="file"
                                accept=".pdf,.ppt,.pptx"
                                multiple
                                className="hidden"
                                onChange={e => {
                                    if (e.target.files?.length) handleMultipleFiles(e.target.files)
                                }}
                            />
                        </label>
                    </div>
                )}

                {fileEntries.map((entry, index) => (
                    <div key={index} className="rounded-md border border-border bg-muted/30 p-3 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">File {index + 1}</span>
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

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <label className={labelClass}>
                                <span className="font-medium">Title <span className="text-destructive">*</span></span>
                                <input
                                    type="text"
                                    value={entry.title}
                                    onChange={e => updateEntry(index, 'title', e.target.value)}
                                    placeholder="e.g. Unit 3 Notes"
                                    className={inputClass}
                                />
                            </label>

                            <label className={labelClass}>
                                <span className="font-medium">Chapter / Unit</span>
                                <input
                                    type="text"
                                    value={entry.chapter}
                                    onChange={e => updateEntry(index, 'chapter', e.target.value)}
                                    placeholder="e.g. Unit 3 — Search Algorithms"
                                    className={inputClass}
                                />
                            </label>
                        </div>

                        {/* File display — div not label to prevent click-to-clear bug */}
                        <div className={labelClass}>
                            <span className="font-medium">File <span className="text-destructive">*</span></span>
                            {entry.file ? (
                                <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm">
                                    <span className="truncate text-green-500">✓ {entry.file.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => setFileEntries(prev => prev.map((e, i) =>
                                            i === index ? { ...e, file: null } : e
                                        ))}
                                        className="ml-2 text-xs text-destructive hover:underline shrink-0"
                                    >
                                        Clear
                                    </button>
                                </div>
                            ) : (
                                <input
                                    type="file"
                                    accept=".pdf,.ppt,.pptx"
                                    onChange={e => {
                                        const file = e.target.files?.[0] ?? null
                                        if (file) {
                                            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '')
                                            setFileEntries(prev => prev.map((entry, i) =>
                                                i === index
                                                    ? { ...entry, file, title: entry.title || nameWithoutExt }
                                                    : entry
                                            ))
                                        }
                                    }}
                                    className={inputClass}
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Error / success / submit — outside the map */}
            {error && <p className="text-sm text-destructive">{error}</p>}
            {success && <p className="text-sm text-green-500">{success}</p>}

            <button
                type="button"
                onClick={handleSubmit}
                disabled={uploading}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
                {uploading
                    ? 'Uploading...'
                    : `Upload ${fileEntries.length > 1 ? `${fileEntries.length} files as a set` : 'note'}`
                }
            </button>
        </div>
    )
}