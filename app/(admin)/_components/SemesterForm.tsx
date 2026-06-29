'use client'

import { useEffect, useState } from 'react'
import SubjectSelector from '@/app/(admin)/_components/SubjectSelector'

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

interface SemesterFormProps {
  open: boolean
  semester: SemesterItem | null
  onClose: () => void
  onSubmit: (data: {
    semester_number: number
    branch: string
    school: string
    is_active: boolean
  }) => void
  isSubmitting: boolean
  error: string | null
  subjects?: SubjectOption[]
  onLinkSubject?: (semesterId: string, subjectId: string) => void | Promise<void>
  onUnlinkSubject?: (semesterId: string, subjectId: string) => void | Promise<void>
}

const initialState = {
  semester_number: 1,
  branch: '',
  school: '',
  is_active: true,
}

export default function SemesterForm({
  open,
  semester,
  onClose,
  onSubmit,
  isSubmitting,
  error,
  subjects = [],
  onLinkSubject,
  onUnlinkSubject,
}: SemesterFormProps) {
  const [formState, setFormState] = useState(initialState)
  const [selectedSubjectId, setSelectedSubjectId] = useState('')

  useEffect(() => {
    if (semester) {
      setFormState({
        semester_number: semester.semester_number,
        branch: semester.branch,
        school: semester.school,
        is_active: semester.is_active,
      })
      return
    }

    setFormState(initialState)
  }, [semester])

  useEffect(() => {
    setSelectedSubjectId('')
  }, [semester])

  if (!open) {
    return null
  }

  const linkedSubjectIds = new Set(
    (semester?.subject_ids ?? [])
      .map((subject) => {
        if (typeof subject === 'string') {
          return subject.trim()
        }
        if (subject && typeof subject === 'object') {
          return (subject as SemesterSubjectValue)._id?.trim() ?? ''
        }
        return ''
      })
      .filter(Boolean)
  )

  const availableSubjects = subjects.filter((subject) => subject.is_active !== false && !linkedSubjectIds.has(subject._id))
  const linkedSubjects = (semester?.subject_ids ?? []).filter((subject) => {
    if (typeof subject === 'string') {
      return Boolean(subject.trim())
    }
    if (subject && typeof subject === 'object') {
      return Boolean((subject as SemesterSubjectValue)._id?.trim())
    }
    return false
  })

  const handleAddSubject = () => {
    if (!semester || !selectedSubjectId) return
    const confirmed = window.confirm('Add this subject to this semester?')
    if (!confirmed) return
    onLinkSubject?.(semester._id, selectedSubjectId)
    setSelectedSubjectId('')
  }

  const handleRemoveSubject = (subjectId: string) => {
    if (!semester || !subjectId) return
    const confirmed = window.confirm('Remove this subject from this semester?')
    if (!confirmed) return
    onUnlinkSubject?.(semester._id, subjectId)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-background shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {semester ? 'Edit Semester' : 'Create Semester'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {semester ? 'Update semester details.' : 'Add a new semester entry.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Close
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(formState)
          }}
          className="space-y-4 px-5 py-5"
        >
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm text-foreground">
              <span>Semester Number</span>
              <input
                type="number"
                min={1}
                max={8}
                value={formState.semester_number}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    semester_number: Number(event.target.value) || 1,
                  }))
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="space-y-1 text-sm text-foreground">
              <span>Branch</span>
              <input
                type="text"
                value={formState.branch}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, branch: event.target.value }))
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="space-y-1 text-sm text-foreground">
              <span>School</span>
              <input
                type="text"
                value={formState.school}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, school: event.target.value }))
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={formState.is_active}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, is_active: event.target.checked }))
              }
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>Active</span>
          </label>

          {semester && (
            <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Linked subjects</h3>
                <p className="text-xs text-muted-foreground">Manage subjects attached to this semester.</p>
              </div>

              <div className="space-y-2">
                {linkedSubjects.length > 0 ? (
                  linkedSubjects.map((subject) => {
                    if (typeof subject === 'string') {
                      return (
                        <div key={subject} className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
                          <span>{subject}</span>
                        </div>
                      )
                    }

                    if (subject && typeof subject === 'object') {
                      const subjectId = (subject as SemesterSubjectValue)._id?.trim()
                      const displayName = (subject as SemesterSubjectValue).display_name?.trim()
                      const adminName = (subject as SemesterSubjectValue).admin_name?.trim()
                      const label = displayName && adminName ? `${displayName} (${adminName})` : displayName || adminName || 'Unknown subject'

                      return (
                        <div key={subjectId ?? label} className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
                          <span>{label}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubject(subjectId ?? '')}
                            className="rounded-md border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                          >
                            Remove
                          </button>
                        </div>
                      )
                    }

                    return null
                  })
                ) : (
                  <div className="rounded-md border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
                    No subjects linked yet.
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium text-foreground">Add subject</label>
                  <SubjectSelector
                    subjects={availableSubjects}
                    value={selectedSubjectId}
                    onChange={setSelectedSubjectId}
                    placeholder="Select a subject"
                    disabled={availableSubjects.length === 0}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddSubject}
                  disabled={!selectedSubjectId || availableSubjects.length === 0}
                  className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-75 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Add Subject
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Required fields: semester number, branch, school.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors duration-75 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : semester ? 'Save Changes' : 'Create Semester'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
