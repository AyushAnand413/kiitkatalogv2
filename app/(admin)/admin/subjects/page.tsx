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
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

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

  const filteredSubjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return subjects.filter((subject) => {
      const searchableText = [
        subject.admin_name,
        subject.display_name,
        subject.aliases?.join(' ') ?? '',
        subject.description ?? '',
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = query === '' || searchableText.includes(query)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? subject.is_active : !subject.is_active)

      return matchesSearch && matchesStatus
    })
  }, [searchQuery, statusFilter, subjects])

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
  }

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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-background shadow-lg">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {editingSubject ? 'Edit subject' : 'Create subject'}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {editingSubject
                      ? 'Update the subject details below.'
                      : 'Enter subject details and save.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
              <div className="px-5 py-5">
                <SubjectForm
                  initialValues={defaultFormValues}
                  onSubmit={handleFormSubmit}
                  onCancel={handleCloseForm}
                  submitting={submitting}
                  error={formError ?? undefined}
                  actionLabel={editingSubject ? 'Save changes' : 'Create subject'}
                />
              </div>
            </div>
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
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid flex-1 gap-3 md:grid-cols-[1.4fr_0.7fr]">
                  <label className="space-y-2 text-sm text-foreground">
                    <span className="font-medium">Search</span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search admin name, display name, aliases, or description"
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <label className="space-y-2 text-sm text-foreground">
                    <span className="font-medium">Status</span>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="all">All</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="text-sm text-muted-foreground">
                    Showing {filteredSubjects.length} of {subjects.length} subjects
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center justify-center rounded-md border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors duration-75 hover:bg-muted/80"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>

            <SubjectTable
              subjects={filteredSubjects}
              onEdit={handleEdit}
              onDeactivate={handleDeactivate}
              deactivatingId={deactivatingId ?? undefined}
            />
          </div>
        )}
      </div>
    </div>
  )
}
