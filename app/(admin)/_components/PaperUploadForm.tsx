'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// ── PaperUploadForm ───────────────────────────────────────────────────────────
// Three-step zero-egress upload flow:
//   1. POST /api/admin/upload/generate-url  → presigned R2 URL
//   2. PUT presignedUrl (browser → R2 directly, server never touches the file)
//   3. POST /api/admin/papers               → create MongoDB Paper record
//
// Auth is currently stubbed in lib/auth.ts; will gate properly once NextAuth
// is configured with the ADMIN_EMAILS whitelist.

interface IUploadFormData {
  subjectId: string
  year: number
  paperType: string
}

interface SubjectOption {
  _id: string
  admin_name: string
  display_name: string
  is_active: boolean
}

interface PaperUploadFormProps {
  subjects: SubjectOption[]
  onCancel?: () => void
  onSuccess?: () => void
}

// ── Exam type options — must match DB Paper.exam_type: midsem|endsem|supplementary|quiz ──

const PAPER_TYPES = [
  { value: 'endsem', label: 'End Semester' },
  { value: 'midsem', label: 'Mid Semester' },
  { value: 'supplementary', label: 'Supplementary' },
  { value: 'quiz', label: 'Quiz' },
]

// ── Shared input class — design system tokens ─────────────────────────────────

const inputClass = cn(
  'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground',
  'placeholder:text-muted-foreground',
  'transition-colors duration-75',
  'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20',
  'disabled:cursor-not-allowed disabled:opacity-50'
)

// ── Component ─────────────────────────────────────────────────────────────────

export default function PaperUploadForm({ subjects, onCancel, onSuccess }: PaperUploadFormProps) {
  const router = useRouter()

  const [formData, setFormData] = useState<IUploadFormData>({
    subjectId: '',
    year: 2026,
    paperType: 'endsem',
  })
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      year: prev.year || new Date().getFullYear(),
    }))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: name === 'year' ? parseInt(value) : value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return
    if (selected.type !== 'application/pdf') { setError('Only PDF files are allowed'); return }
    if (selected.size > 50 * 1024 * 1024) { setError('File must be smaller than 50 MB'); return }
    setFile(selected)
    setError(null)
  }

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault()
    if (!file || !formData.subjectId) { setError('Please select a file and select a subject'); return }

    setLoading(true)
    setError(null)
    setSuccess(false)
    setProgress(0)

    try {
      // ── Step 1: presigned URL ─────────────────────────────────────────────
      const urlRes = await fetch('/api/admin/upload/generate-url', { method: 'POST' })
      if (!urlRes.ok) throw new Error('Failed to generate upload URL')
      const { presignedUrl, s3Key } = await urlRes.json()

      // ── Step 2: upload directly to R2 (zero-egress) ──────────────────────
      setProgress(40)
      const uploadRes = await fetch(presignedUrl, {
        method: 'PUT', body: file,
        headers: { 'Content-Type': 'application/pdf' },
      })
      if (!uploadRes.ok) throw new Error('Failed to upload file to storage')

      // ── Step 3: create Paper record in MongoDB ────────────────────────────
      setProgress(75)
      const paperRes = await fetch('/api/admin/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: formData.subjectId,
          year: formData.year,
          exam_type: formData.paperType,
          r2StorageKey: s3Key,
        }),
      })
      if (!paperRes.ok) {
        const data = await paperRes.json().catch(() => ({}))
        throw new Error((data as any).error ?? 'Failed to create paper record')
      }
      const { paperId } = await paperRes.json()

      // ── Step 4: dispatch OCR / Gemini extraction pipeline (async) ────────
      // Fire-and-forget — the worker picks this up from the queue.
      // Failure here is non-fatal: admin can re-trigger from the pipeline table.
      setProgress(90)
      await fetch(`/api/admin/papers/${paperId}/process`, { method: 'POST' }).catch(() => {})

      setProgress(100)
      setSuccess(true)
      onSuccess?.()
      setFormData({ subjectId: '', year: new Date().getFullYear(), paperType: 'endsem' })
      setFile(null)
      router.refresh()
    } catch (err: any) {
      setError(err.message ?? 'An unexpected error occurred')
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Subject */}
      <div>
        <label htmlFor="subjectId" className="mb-1.5 block text-xs font-medium text-foreground">
          Subject <span className="text-destructive">*</span>
        </label>
        <select
          id="subjectId"
          name="subjectId"
          value={formData.subjectId}
          onChange={handleChange}
          className={inputClass}
          required
          disabled={loading}
        >
          <option value="">Select a subject</option>
          {subjects.map((subject) => (
            <option key={subject._id} value={subject._id}>
              {`${subject.display_name} (${subject.admin_name})`}
            </option>
          ))}
        </select>
      </div>

      {/* Year + Exam type — side by side */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="year" className="mb-1.5 block text-xs font-medium text-foreground">
            Year <span className="text-destructive">*</span>
          </label>
          <input
            type="number" id="year" name="year"
            value={formData.year} onChange={handleChange}
            min={2000} max={2100}
            className={inputClass} required disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="paperType" className="mb-1.5 block text-xs font-medium text-foreground">
            Exam type <span className="text-destructive">*</span>
          </label>
          <select
            id="paperType" name="paperType"
            value={formData.paperType} onChange={handleChange}
            className={inputClass} required disabled={loading}
          >
            {PAPER_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* PDF file picker */}
      <div>
        <label htmlFor="file" className="mb-1.5 block text-xs font-medium text-foreground">
          PDF file <span className="text-destructive">*</span>
        </label>
        <input
          type="file" id="file" accept=".pdf"
          onChange={handleFileChange}
          className={cn(inputClass, 'cursor-pointer py-1.5')}
          required disabled={loading}
        />
        {file && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {file.name} — {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        )}
      </div>

      {/* Upload progress bar */}
      {progress > 0 && progress < 100 && (
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Uploading…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2.5">
          <AlertCircle className="mt-px size-3.5 shrink-0 text-destructive" />
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}

      {/* Success state */}
      {success && (
        <div className="flex items-start gap-2.5 rounded-md border border-accent-border bg-accent px-3 py-2.5">
          <CheckCircle2 className="mt-px size-3.5 shrink-0 text-primary" />
          <p className="text-xs text-accent-foreground">
            Paper uploaded. AI processing will begin shortly.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading} className="w-full sm:w-auto">
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading || !file} className="w-full sm:w-auto">
          {loading ? `Uploading… ${progress}%` : 'Upload paper'}
        </Button>
      </div>
    </form>
  )
}
