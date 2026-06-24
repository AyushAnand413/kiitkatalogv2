'use client'

import { useEffect, useState } from 'react'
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

  useEffect(() => {
    async function loadSemesters() {
      try {
        const response = await fetch('/api/admin/semesters')
        const payload = await response.json()

        if (!response.ok || !payload?.success) {
          setError(payload?.error || 'Unable to load semesters')
          return
        }

        setSemesters(payload.semesters || [])
      } catch (caught) {
        setError('Unable to load semesters')
      } finally {
        setLoading(false)
      }
    }

    loadSemesters()
  }, [])

  return (
    <div className="min-h-full bg-background">
      <div className="border-b border-border bg-background px-6 py-4">
        <h1 className="text-lg font-bold tracking-tight text-foreground">Semesters</h1>
        <p className="text-xs text-muted-foreground">Review semester entries and subject mappings.</p>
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
              <SemesterTable semesters={semesters} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
