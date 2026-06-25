'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import PaperUploadForm from '@/app/(admin)/components/PaperUploadForm'
import PaperForm, { type PaperFormValues } from '@/app/(admin)/_components/PaperForm'
import { PaperTable, type PaperItem } from '@/app/(admin)/_components/PaperTable'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export default function AdminPapersPage() {
  const [papers, setPapers] = useState<PaperItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingPaper, setEditingPaper] = useState<PaperItem | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null)

  const fetchPapers = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/papers')
      const result = (await response.json()) as ApiResponse<PaperItem[]>
      if (!response.ok || !result.success) {
        setError(result.error || 'Unable to load papers')
        setPapers([])
      } else {
        setPapers(result.data ?? [])
      }
    } catch (err) {
      setError('Unable to load papers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPapers()
  }, [])

  const defaultFormValues: PaperFormValues = useMemo(
    () => ({
      display_name: editingPaper?.display_name ?? '',
      subject_id: editingPaper?.subject_id?._id ?? '',
      subject_name_on_paper: editingPaper?.subject_name_on_paper ?? '',
      subject_code_on_paper: editingPaper?.subject_code_on_paper ?? '',
      year: editingPaper?.year ?? new Date().getFullYear(),
      exam_type: editingPaper?.exam_type ?? 'midsem',
      parse_status: editingPaper?.parse_status ?? 'pending',
      parse_error: editingPaper?.parse_error ?? '',
      is_active: editingPaper?.is_active ?? true,
    }),
    [editingPaper]
  )

  const openEditForm = (paper: PaperItem) => {
    setEditingPaper(paper)
    setFormError(null)
    setFormOpen(true)
  }

  const handleCancel = () => {
    setFormOpen(false)
    setEditingPaper(null)
    setFormError(null)
  }

  const handleFormSubmit = async (values: PaperFormValues) => {
    if (!editingPaper) return

    setSubmitting(true)
    setFormError(null)

    try {
      const response = await fetch(`/api/admin/papers/${editingPaper._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        setFormError(result.error || 'Unable to update paper')
        return
      }

      await fetchPapers()
      setFormOpen(false)
      setEditingPaper(null)
    } catch (err) {
      setFormError('Unable to update paper')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeactivate = async (paper: PaperItem) => {
    if (!confirm(`Deactivate paper "${paper.display_name}"?`)) {
      return
    }

    setDeactivatingId(paper._id)
    try {
      const response = await fetch(`/api/admin/papers/${paper._id}`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        setError(result.error || 'Unable to deactivate paper')
      } else {
        await fetchPapers()
      }
    } catch (err) {
      setError('Unable to deactivate paper')
    } finally {
      setDeactivatingId(null)
    }
  }

  return (
    <div className="min-h-full bg-background px-6 py-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground">Paper Management</h1>
          <p className="text-xs text-muted-foreground">Upload, edit metadata, and deactivate papers.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={fetchPapers}>Refresh Papers</Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-foreground">Upload a new paper</h2>
            <p className="text-xs text-muted-foreground">Use the existing upload form to add paper PDFs to the database.</p>
          </div>
          <PaperUploadForm />
        </div>

        {formOpen && (
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Edit paper metadata</h2>
                <p className="text-xs text-muted-foreground">Update display fields and parser status for the selected paper.</p>
              </div>
            </div>
            <PaperForm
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
            Loading papers...
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && (
          <PaperTable
            papers={papers}
            onEdit={openEditForm}
            onDeactivate={handleDeactivate}
            deactivatingId={deactivatingId ?? undefined}
          />
        )}
      </div>
    </div>
  )
}
