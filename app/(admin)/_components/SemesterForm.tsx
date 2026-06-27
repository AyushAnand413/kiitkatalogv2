'use client'

import { useEffect, useState } from 'react'

interface SemesterItem {
  _id: string
  semester_number: number
  branch: string
  school: string
  subject_ids: Array<unknown>
  is_active: boolean
  createdAt: string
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
}: SemesterFormProps) {
  const [formState, setFormState] = useState(initialState)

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

  if (!open) {
    return null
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
