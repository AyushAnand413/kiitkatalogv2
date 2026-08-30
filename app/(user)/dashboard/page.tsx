import { Suspense } from 'react'
import { getSemesters } from '@/lib/data/semesters'
import { toSemester } from '@/lib/data/transforms'
import DashboardContent from './dashboard-content'

export default async function DashboardPage() {
  const rawSemesters = await getSemesters()
  const initialSemesters = rawSemesters.map(toSemester)

  return (
    <Suspense>
      <DashboardContent initialSemesters={initialSemesters} />
    </Suspense>
  )
}
