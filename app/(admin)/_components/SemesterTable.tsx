import React from 'react'

interface SemesterSubjectValue {
  _id?: string
  admin_name?: string
  display_name?: string
  is_active?: boolean
}

interface SemesterTableProps {
  semesters: Array<{
    _id: string
    semester_number: number
    branch: string
    school: string
    subject_ids: Array<SemesterSubjectValue | string | null | undefined>
    is_active: boolean
    createdAt: string
  }>
  onEdit: (semester: {
    _id: string
    semester_number: number
    branch: string
    school: string
    subject_ids: Array<SemesterSubjectValue | string | null | undefined>
    is_active: boolean
    createdAt: string
  }) => void
  onDeactivate: (semesterId: string) => void
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatSubjectLabel(subject: SemesterSubjectValue | string | null | undefined) {
  if (typeof subject === 'string') {
    return subject.trim()
  }

  if (subject && typeof subject === 'object') {
    const displayName = subject.display_name?.trim()
    const adminName = subject.admin_name?.trim()

    if (displayName || adminName) {
      return displayName && adminName ? `${displayName} (${adminName})` : displayName || adminName || 'Unknown subject'
    }

    const fallbackId = (subject as { _id?: unknown })._id
    if (typeof fallbackId === 'string' && fallbackId.trim()) {
      return fallbackId.trim()
    }
  }

  return ''
}

export default function SemesterTable({ semesters, onEdit, onDeactivate }: SemesterTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <th className="px-4 py-3">Semester</th>
            <th className="px-4 py-3">Branch</th>
            <th className="px-4 py-3">School</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {semesters.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                No semesters found.
              </td>
            </tr>
          ) : (
            semesters.map((semester) => {
              const activeLabel = semester.is_active ? 'Active' : 'Inactive'
              const badgeClass = semester.is_active
                ? 'inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700'
                : 'inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700'
              const subjectLabels = (semester.subject_ids ?? [])
                .map(formatSubjectLabel)
                .filter((label): label is string => Boolean(label.trim()))

              return (
                <React.Fragment key={semester._id}>
                  <tr key={`${semester._id}-main`} className="transition-colors duration-75 hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">{semester.semester_number}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{semester.branch}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{semester.school}</td>
                    <td className="px-4 py-3">
                      <span className={badgeClass}>{activeLabel}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(semester.createdAt)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(semester)}
                          className="rounded-md border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors duration-75 hover:bg-muted/80"
                        >
                          Edit
                        </button>
                        {semester.is_active ? (
                          <button
                            type="button"
                            onClick={() => onDeactivate(semester._id)}
                            className="rounded-md border border-destructive bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700 transition-colors duration-75 hover:bg-red-100"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500"
                          >
                            Inactive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  <tr key={`${semester._id}-subjects`} className="bg-muted/5 border-b border-border/80">
                    <td colSpan={6} className="px-4 pt-3 pb-4 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Subjects:</span>{' '}
                      {subjectLabels.length > 0 ? subjectLabels.join(', ') : 'No subjects'}
                    </td>
                  </tr>
                </React.Fragment>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
