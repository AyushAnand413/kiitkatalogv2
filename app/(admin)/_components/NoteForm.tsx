'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface NoteFormValues {
    title: string
    chapter: string
    content_type: string
    file_type: string
    status: string
    is_active: boolean
}

interface NoteFormProps {
    initialValues: NoteFormValues
    onSubmit: (values: NoteFormValues) => Promise<void>
    onCancel: () => void
    submitting: boolean
    error?: string
}

const inputClass = cn(
    'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground',
    'outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
)

export default function NoteForm({ initialValues, onSubmit, onCancel, submitting, error }: NoteFormProps) {
    const [values, setValues] = useState<NoteFormValues>(initialValues)

    useEffect(() => {
        setValues(initialValues)
    }, [initialValues])

    const update = (field: keyof NoteFormValues, value: any) => {
        setValues(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await onSubmit(values)
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="space-y-1 text-sm text-foreground">
                    <span className="font-medium">Title</span>
                    <input
                        type="text"
                        value={values.title}
                        onChange={e => update('title', e.target.value)}
                        className={inputClass}
                        disabled={submitting}
                    />
                </label>

                <label className="space-y-1 text-sm text-foreground">
                    <span className="font-medium">Chapter / Unit</span>
                    <input
                        type="text"
                        value={values.chapter}
                        onChange={e => update('chapter', e.target.value)}
                        className={inputClass}
                        disabled={submitting}
                    />
                </label>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="space-y-1 text-sm text-foreground">
                    <span className="font-medium">Content Type</span>
                    <select value={values.content_type} onChange={e => update('content_type', e.target.value)} className={inputClass} disabled={submitting}>
                        <option value="teacher-material">Teacher Material</option>
                        <option value="student-handwritten">Student Handwritten</option>
                        <option value="student-typed">Student Typed</option>
                    </select>
                </label>

                <label className="space-y-1 text-sm text-foreground">
                    <span className="font-medium">File Type</span>
                    <select value={values.file_type} onChange={e => update('file_type', e.target.value)} className={inputClass} disabled={submitting}>
                        <option value="pdf">PDF</option>
                        <option value="ppt">PPT</option>
                        <option value="pptx">PPTX</option>
                    </select>
                </label>

                <label className="space-y-1 text-sm text-foreground">
                    <span className="font-medium">Status</span>
                    <select value={values.status} onChange={e => update('status', e.target.value)} className={inputClass} disabled={submitting}>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </label>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                    type="checkbox"
                    checked={values.is_active}
                    onChange={e => update('is_active', e.target.checked)}
                    disabled={submitting}
                    className="rounded border-border"
                />
                <span className="font-medium">Active</span>
            </label>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save changes'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                    Cancel
                </Button>
            </div>
        </form>
    )
}