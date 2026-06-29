'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import SemesterForm from '../../_components/SemesterForm'
import SemesterTable from '../../_components/SemesterTable'

interface SemesterSubjectValue {
  _id?: string
  admin_name?: string
  display_name?: string
  is_active?: boolean
}

interface SemesterItem {
  _id: string
  semester_number: number
  branch: string
  school: string
  subject_ids: Array<SemesterSubjectValue | string | null | undefined>
  is_active: boolean
  createdAt: string
}

interface SubjectOption {
  _id: string
  admin_name: string
  display_name: string
  is_active?: boolean
}

export default function AdminSemestersPage() {
  const [semesters, setSemesters] = useState<SemesterItem[]>([])
  const [subjects, setSubjects] = useState<SubjectOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState<SemesterItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [semesterFilter, setSemesterFilter] = useState<'all' | number>('all')
  const [branchFilter, setBranchFilter] = useState('all')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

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

  const loadSubjects = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/subjects')
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setSubjects([])
        return
      }

      setSubjects(payload.subjects || [])
    } catch {
      setSubjects([])
    }
  }, [])

  useEffect(() => {
    loadSemesters()
    loadSubjects()
  }, [loadSemesters, loadSubjects])

  const activeSemester = useMemo(
    () => selectedSemester,
    [selectedSemester]
  )

  const branches = useMemo(
    () => Array.from(new Set(semesters.map((semester) => semester.branch))).sort(),
    [semesters]
  )

  const schools = useMemo(
    () => Array.from(new Set(semesters.map((semester) => semester.school))).sort(),
    [semesters]
  )

  const filteredSemesters = useMemo(() => {
    return semesters.filter((semester) => {
      const query = searchQuery.trim().toLowerCase()
      const matchesQuery =
        query === '' ||
        semester.branch.toLowerCase().includes(query) ||
        semester.school.toLowerCase().includes(query)

      const matchesSemester =
        semesterFilter === 'all' || semester.semester_number === semesterFilter

      const matchesBranch = branchFilter === 'all' || semester.branch === branchFilter
      const matchesSchool = schoolFilter === 'all' || semester.school === schoolFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? semester.is_active : !semester.is_active)

      return matchesQuery && matchesSemester && matchesBranch && matchesSchool && matchesStatus
    })
  }, [semesters, searchQuery, semesterFilter, branchFilter, schoolFilter, statusFilter])

  const clearFilters = () => {
    setSearchQuery('')
    setSemesterFilter('all')
    setBranchFilter('all')
    setSchoolFilter('all')
    setStatusFilter('all')
  }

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
        body: JSON.stringify(data),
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

  const handleLinkSubject = async (semesterId: string, subjectId: string) => {
    setSubmitting(true)
    setFormError(null)

    try {
      const response = await fetch(`/api/admin/semesters/${semesterId}/subjects`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject_id: subjectId }),
      })
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setFormError(payload?.error || 'Failed to link subject')
        return
      }

      const nextSemester = payload.semester as SemesterItem
      setSelectedSemester(nextSemester)
      setSemesters((prev) => prev.map((semester) => (semester._id === nextSemester._id ? nextSemester : semester)))
    } catch {
      setFormError('Failed to link subject')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUnlinkSubject = async (semesterId: string, subjectId: string) => {
    setSubmitting(true)
    setFormError(null)

    try {
      const response = await fetch(`/api/admin/semesters/${semesterId}/subjects/${subjectId}`, {
        method: 'DELETE',
      })
      const payload = await response.json()

      if (!response.ok || !payload?.success) {
        setFormError(payload?.error || 'Failed to unlink subject')
        return
      }

      const nextSemester = payload.semester as SemesterItem
      setSelectedSemester(nextSemester)
      setSemesters((prev) => prev.map((semester) => (semester._id === nextSemester._id ? nextSemester : semester)))
    } catch {
      setFormError('Failed to unlink subject')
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

          <div className="rounded-lg border border-border bg-card p-4 space-y-4">
            <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label className="space-y-2 text-sm text-foreground">
                  <span className="font-medium">Search</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Branch or school"
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <label className="space-y-2 text-sm text-foreground">
                  <span className="font-medium">Semester</span>
                  <select
                    value={semesterFilter}
                    onChange={(event) => setSemesterFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="all">All</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                      <option key={semester} value={semester}>
                        {semester}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2 text-sm text-foreground">
                  <span className="font-medium">Branch</span>
                  <select
                    value={branchFilter}
                    onChange={(event) => setBranchFilter(event.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="all">All</option>
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2 text-sm text-foreground">
                  <span className="font-medium">School</span>
                  <select
                    value={schoolFilter}
                    onChange={(event) => setSchoolFilter(event.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="all">All</option>
                    {schools.map((school) => (
                      <option key={school} value={school}>
                        {school}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <label className="space-y-2 text-sm text-foreground w-full max-w-xs">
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

                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm font-medium text-foreground transition-colors duration-75 hover:bg-muted/80"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>
                Showing {filteredSemesters.length} of {semesters.length} semesters
              </span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-muted-foreground">Loading semesters...</div>
            ) : error ? (
              <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            ) : (
              <SemesterTable
                semesters={filteredSemesters}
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
        subjects={subjects}
        onLinkSubject={handleLinkSubject}
        onUnlinkSubject={handleUnlinkSubject}
      />
    </div>
  )
}
