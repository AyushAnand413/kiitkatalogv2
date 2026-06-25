'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import SubjectForm, { type SubjectFormValues } from '@/app/(admin)/_components/SubjectForm'
import { SubjectTable, type SubjectItem } from '@/app/(admin)/_components/SubjectTable'

interface ApiResponse<T> {
  success: boolean
  subjects?: T
  subject?: T
  error?: string
}

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null)

  const fetchSubjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/subjects')
      const result = (await response.json()) as ApiResponse<SubjectItem[]>
      if (!response.ok || !result.success) {
        setError(result.error || 'Unable to load subjects')
        setSubjects([])
      } else {
        setSubjects(result.subjects ?? [])
      }
    } catch (err) {
      setError('Unable to load subjects')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubjects()
  }, [])

  const defaultFormValues: SubjectFormValues = useMemo(
    () => ({
      admin_name: editingSubject?.admin_name ?? '',
      display_name: editingSubject?.display_name ?? '',
      aliases: editingSubject?.aliases.join(', ') ?? '',
      description: editingSubject?.description ?? '',
      is_active: editingSubject?.is_active ?? true,
    }),
    [editingSubject]
  )

  const handleOpenCreate = () => {
    setEditingSubject(null)
    setFormError(null)
    setFormOpen(true)
  }

  const handleEdit = (subject: SubjectItem) => {
    setEditingSubject(subject)
    setFormError(null)
    setFormOpen(true)
  }

  const handleCloseForm = () => {
    setFormOpen(false)
    setEditingSubject(null)
    setFormError(null)
  }

  const handleFormSubmit = async (values: SubjectFormValues) => {
    setSubmitting(true)
    setFormError(null)

    try {
      const payload = {
        admin_name: values.admin_name,
        display_name: values.display_name,
        aliases: values.aliases
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        description: values.description,
        is_active: values.is_active,
      }

      const endpoint = editingSubject
        ? `/api/admin/subjects/${editingSubject._id}`
        : '/api/admin/subjects'
      const method = editingSubject ? 'PATCH' : 'POST'

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()

      if (!response.ok || !result.success) {
        setFormError(result.error || 'Unable to save subject')
        return
      }

      await fetchSubjects()
      // Ensure the refreshed list is visible to the user
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
      setFormOpen(false)
      setEditingSubject(null)
    } catch (err) {
      setFormError('Unable to save subject')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeactivate = async (subject: SubjectItem) => {
    if (!confirm(`Deactivate subject "${subject.admin_name}"?`)) {
      return
    }

    setDeactivatingId(subject._id)
    try {
      const response = await fetch(`/api/admin/subjects/${subject._id}`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        setError(result.error || 'Unable to deactivate subject')
      } else {
        await fetchSubjects()
        // Scroll to top so user sees the updated list after deactivation
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (err) {
      setError('Unable to deactivate subject')
    } finally {
      setDeactivatingId(null)
    }
  }

  return (
    <div className="min-h-full bg-background px-6 py-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground">Subject Management</h1>
          <p className="text-xs text-muted-foreground">Create, update, and deactivate subjects.</p>
        </div>
        <Button onClick={handleOpenCreate}>Create Subject</Button>
      </div>

      <div className="space-y-4">
        {formOpen && (
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {editingSubject ? 'Edit subject' : 'Create a new subject'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {editingSubject
                    ? 'Update the subject details below.'
                    : 'Enter subject details and save.'}
                </p>
              </div>
            </div>
            <SubjectForm
              initialValues={defaultFormValues}
              onSubmit={handleFormSubmit}
              onCancel={handleCloseForm}
              submitting={submitting}
              error={formError ?? undefined}
              actionLabel={editingSubject ? 'Save changes' : 'Create subject'}
            />
          </div>
        )}

        {loading && (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Loading subjects...
          </div>
        )}

        {error && !loading && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && (
          <SubjectTable
            subjects={subjects}
            onEdit={handleEdit}
            onDeactivate={handleDeactivate}
            deactivatingId={deactivatingId ?? undefined}
          />
        )}
      </div>
    </div>
  )
}
