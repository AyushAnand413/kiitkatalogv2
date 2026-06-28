'use client'

import { Button } from '@/components/ui/button'
import type { SubjectFormValues } from './SubjectForm'

export interface SubjectItem {
  _id: string
  admin_name: string
  display_name: string
  aliases: string[]
  description: string
  is_active: boolean
  createdAt: string
}

interface SubjectTableProps {
  subjects: SubjectItem[]
  onEdit: (subject: SubjectItem) => void
  onDeactivate: (subject: SubjectItem) => void
  deactivatingId?: string
}

export function SubjectTable({ subjects, onEdit, onDeactivate, deactivatingId }: SubjectTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
        <thead className="bg-background">
          <tr>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Admin Name</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Display Name</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Aliases</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Description</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Status</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Created At</th>
            <th className="border-b border-border px-4 py-3 font-semibold text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((subject) => (
            <tr
              key={subject._id}
              className={subject.is_active ? 'hover:bg-muted' : 'bg-muted/50 text-muted-foreground'}
            >
              <td className="border-b border-border px-4 py-3 font-medium text-foreground">{subject.admin_name}</td>
              <td className="border-b border-border px-4 py-3 text-foreground">{subject.display_name}</td>
              <td className="border-b border-border px-4 py-3 text-foreground">{subject.aliases.length}</td>
              <td className="border-b border-border px-4 py-3 text-foreground truncate max-w-[18rem]">{subject.description || '—'}</td>
              <td className="border-b border-border px-4 py-3">
                <span className={subject.is_active ? 'inline-flex rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary' : 'inline-flex rounded-md bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground'}>
                  {subject.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="border-b border-border px-4 py-3 text-foreground">{new Date(subject.createdAt).toLocaleDateString()}</td>
              <td className="border-b border-border px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(subject)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={!subject.is_active || deactivatingId === subject._id}
                    onClick={() => onDeactivate(subject)}
                  >
                    {subject.is_active ? (deactivatingId === subject._id ? 'Deactivating…' : 'Deactivate') : 'Inactive'}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {subjects.length === 0 && (
            <tr>
              <td colSpan={7} className="p-12 text-center text-sm text-muted-foreground">
                No subjects found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
