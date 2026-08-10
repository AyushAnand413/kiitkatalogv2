'use client'

import { Button } from '@/components/ui/button'

export interface PaperSubject {
  _id: string
  admin_name: string
  display_name: string
}

export interface PaperItem {
  _id: string
  display_name: string
  subject_name_on_paper: string
  subject_code_on_paper: string
  year: number
  exam_type: string
  parse_status: string
  parse_error: string
  is_active: boolean
  createdAt: string
  subject_id: PaperSubject | null
}

interface PaperTableProps {
  papers: PaperItem[]
  onEdit: (paper: PaperItem) => void
  onDeactivate: (paper: PaperItem) => void
  deactivatingId?: string
}

export function PaperTable({ papers, onEdit, onDeactivate, deactivatingId }: PaperTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
        <thead className="bg-background">
          <tr>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Display Name</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Subject</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Year</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Exam Type</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Parse Status</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Active</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Created At</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {papers.map((paper) => (
            <tr
              key={paper._id}
              className={paper.is_active ? 'hover:bg-muted' : 'bg-muted/50 text-muted-foreground'}
            >
              <td className="border-b border-border px-4 py-3 font-medium text-foreground">{paper.display_name}</td>
              <td className="border-b border-border px-4 py-3 text-foreground">
                {paper.subject_id
                    ? `${paper.subject_id.admin_name} (${paper.subject_id.display_name})`
                    : 'Unknown'}
              </td>
              <td className="border-b border-border px-4 py-3 text-foreground">{paper.year}</td>
              <td className="border-b border-border px-4 py-3 text-foreground">{paper.exam_type}</td>
              <td className="border-b border-border px-4 py-3 text-foreground">{paper.parse_status}</td>
              <td className="border-b border-border px-4 py-3">
                <span className={paper.is_active ? 'inline-flex rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary' : 'inline-flex rounded-md bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground'}>
                  {paper.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="border-b border-border px-4 py-3 text-foreground">{new Date(paper.createdAt).toLocaleDateString()}</td>
              <td className="border-b border-border px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(paper)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeactivate(paper)}
                    disabled={!paper.is_active || deactivatingId === paper._id}
                  >
                    {paper.is_active ? (deactivatingId === paper._id ? 'Deactivating…' : 'Deactivate') : 'Inactive'}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {papers.length === 0 && (
            <tr>
              <td colSpan={8} className="p-12 text-center text-sm text-muted-foreground">
                No papers found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
