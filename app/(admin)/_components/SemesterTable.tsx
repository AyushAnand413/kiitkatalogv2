interface SemesterTableProps {
  semesters: Array<{
    _id: string
    semester_number: number
    branch: string
    school: string
    subject_ids: Array<unknown>
    is_active: boolean
    createdAt: string
  }>
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function SemesterTable({ semesters }: SemesterTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <th className="px-4 py-3">Semester</th>
            <th className="px-4 py-3">Branch</th>
            <th className="px-4 py-3">School</th>
            <th className="px-4 py-3">Subjects</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {semesters.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                No semesters found.
              </td>
            </tr>
          ) : (
            semesters.map((semester) => {
              const activeLabel = semester.is_active ? 'Active' : 'Inactive'
              const badgeClass = semester.is_active
                ? 'inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700'
                : 'inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700'

              return (
                <tr key={semester._id} className="transition-colors duration-75 hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium text-foreground">{semester.semester_number}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{semester.branch}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{semester.school}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{semester.subject_ids?.length ?? 0}</td>
                  <td className="px-4 py-3">
                    <span className={badgeClass}>{activeLabel}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(semester.createdAt)}</td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
