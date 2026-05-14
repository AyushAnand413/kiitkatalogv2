'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, BookOpen } from 'lucide-react'
import { StatsBar } from '@/components/dashboard/stats-bar'
import { SemesterTabs } from '@/components/dashboard/semester-tabs'
import { SubjectCard } from '@/components/dashboard/subject-card'
import { MOCK_SEMESTERS } from '@/lib/mock/semesters'
import { MOCK_SUBJECTS_BY_SEMESTER } from '@/lib/mock/subjects'

// ── DashboardPage ─────────────────────────────────────────────────────────────
// Semester browser: select S1–S8, browse subject cards, navigate to a subject.
// Data is mocked until GET /api/semesters and GET /api/semesters/:id/subjects
// are wired to MongoDB.

export default function DashboardPage() {
  const [activeSemester, setActiveSemester] = useState(3)

  const semester  = MOCK_SEMESTERS.find((s) => s.id === activeSemester)!
  const subjects  = MOCK_SUBJECTS_BY_SEMESTER[activeSemester] ?? []

  return (
    <div className="flex min-h-screen flex-col">
      <StatsBar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">

        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Browse PYQs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Select your semester and pick a subject to view past year questions and solutions.
          </p>
        </div>

        {/* Semester selector */}
        <div className="mb-6">
          <SemesterTabs
            semesters={MOCK_SEMESTERS}
            activeId={activeSemester}
            onChange={setActiveSemester}
          />
        </div>

        {/* Active semester summary */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-foreground">
              Semester {activeSemester}
            </h2>
            <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {semester.subjects} subjects
            </span>
            <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {semester.papers} papers
            </span>
          </div>
          <Link
            href={`/semester/${activeSemester}`}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all
            <ChevronRight className="size-3" />
          </Link>
        </div>

        {/* Subject grid */}
        {subjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {subjects.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
            <BookOpen className="mb-3 size-8 text-muted-foreground/50" />
            <p className="text-sm font-medium text-muted-foreground">No subjects found</p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Papers for this semester haven&apos;t been uploaded yet.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
