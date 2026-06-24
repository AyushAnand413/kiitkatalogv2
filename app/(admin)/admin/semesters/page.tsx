'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import SemesterForm from '../../_components/SemesterForm'
import SemesterTable from '../../_components/SemesterTable'

interface SemesterItem {
  _id: string
  semester_number: number
  branch: string
  school: string
  subject_ids: Array<unknown>
  is_active: boolean
  createdAt: string
}

export default function AdminSemestersPage() {
  const [semesters, setSemesters] = useState<SemesterItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState<SemesterItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const loadSemesters = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/admin/semesters')
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setError(payload?.error || 'Unable to load semesters')
        setSemesters([])
        return
      }

      setSemesters(payload.semesters || [])
    } catch {
      setError('Unable to load semesters')
      setSemesters([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSemesters()
  }, [loadSemesters])

  const activeSemester = useMemo(
    () => selectedSemester,
    [selectedSemester]
  )

  const handleCreateClick = () => {
    setSelectedSemester(null)
    setFormError(null)
    setFormOpen(true)
  }

  const handleEditClick = (semester: SemesterItem) => {
    setSelectedSemester(semester)
    setFormError(null)
    setFormOpen(true)
  }

  const handleCloseForm = () => {
    setFormOpen(false)
    setSelectedSemester(null)
    setFormError(null)
  }

  const submitSemester = async (data: {
    semester_number: number
    branch: string
    school: string
    is_active: boolean
  }) => {
    setSubmitting(true)
    setFormError(null)

    try {
      const method = selectedSemester ? 'PATCH' : 'POST'
      const url = selectedSemester
        ? `/api/admin/semesters/${selectedSemester._id}`
        : '/api/admin/semesters'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, subject_ids: [] }),
      })
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setFormError(payload?.error || 'Failed to save semester')
        return
      }

      handleCloseForm()
      loadSemesters()
    } catch {
      setFormError('Failed to save semester')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeactivate = async (semesterId: string) => {
    const confirmed = window.confirm('Deactivate this semester?')
    if (!confirmed) {
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      const response = await fetch(`/api/admin/semesters/${semesterId}`, {
        method: 'DELETE',
      })
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setFormError(payload?.error || 'Failed to deactivate semester')
        return
      }

      loadSemesters()
    } catch {
      setFormError('Failed to deactivate semester')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-full bg-background">
      <div className="border-b border-border bg-background px-6 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">Semesters</h1>
            <p className="text-xs text-muted-foreground">Review semester entries and subject mappings.</p>
          </div>
          <button
            type="button"
            onClick={handleCreateClick}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-75 hover:bg-primary-hover"
          >
            Create Semester
          </button>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">Semester catalog</h2>
            <p className="text-xs text-muted-foreground">Data is loaded from the admin semester API.</p>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            {loading ? (
              <div className="py-12 text-center text-sm text-muted-foreground">Loading semesters…</div>
            ) : error ? (
              <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            ) : (
              <SemesterTable
                semesters={semesters}
                onEdit={handleEditClick}
                onDeactivate={handleDeactivate}
              />
            )}
          </div>
        </div>
      </div>

      <SemesterForm
        open={formOpen}
        semester={activeSemester}
        onClose={handleCloseForm}
        onSubmit={submitSemester}
        isSubmitting={submitting}
        error={formError}
      />
    </div>
  )
}
