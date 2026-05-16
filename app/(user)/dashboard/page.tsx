'use client'

import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { BookOpen, X } from 'lucide-react'
import { StatsBar } from '@/components/dashboard/stats-bar'
import { SemesterTabs } from '@/components/dashboard/semester-tabs'
import { SubjectCard } from '@/components/dashboard/subject-card'
import { SchoolSelector } from '@/components/dashboard/school-selector'
import { BranchSelector } from '@/components/dashboard/branch-selector'
import { MOCK_SEMESTERS } from '@/lib/mock/semesters'
import { MOCK_SCHOOLS, getSchool, getBranch, getSubjectsBySemester } from '@/lib/mock/schools'

// ── DashboardPage ─────────────────────────────────────────────────────────────
// Three-screen flow: School → Branch → Semester + subjects.
// Selection is stored in URL params (?school=kscs&branch=cse) so the URL is
// shareable and the back button works naturally.
//
// Data is mocked until API routes are wired to MongoDB.

// ── Inner content — uses useSearchParams (requires Suspense wrapper) ───────────

function DashboardContent() {
  const searchParams = useSearchParams()
  const router       = useRouter()

  const schoolId = searchParams.get('school')
  const branchId = searchParams.get('branch')

  const school = schoolId ? getSchool(schoolId) : null
  const branch = schoolId && branchId ? getBranch(schoolId, branchId) : null

  // ── Screen 1: school selection ──────────────────────────────────────────────
  if (!school) {
    return (
      <SchoolSelector
        schools={MOCK_SCHOOLS}
        onSelect={(id) => router.push(`/dashboard?school=${id}`)}
      />
    )
  }

  // ── Screen 2: branch selection ──────────────────────────────────────────────
  if (!branch) {
    return (
      <BranchSelector
        school={school}
        onSelect={(id) => router.push(`/dashboard?school=${schoolId}&branch=${id}`)}
        onBack={() => router.push('/dashboard')}
      />
    )
  }

  // ── Screen 3: semester + subject browser ─────────────────────────────────────
  return (
    <SubjectBrowser
      schoolId={schoolId!}
      branchId={branchId!}
      schoolName={school.shortName}
      branchName={branch.name}
      branchCode={branch.code}
      onClear={() => router.push('/dashboard')}
    />
  )
}

// ── SubjectBrowser — semester + subject grid ───────────────────────────────────

interface SubjectBrowserProps {
  schoolId:   string
  branchId:   string
  schoolName: string
  branchName: string
  branchCode: string
  onClear:    () => void
}

function SubjectBrowser({
  schoolId, branchId,
  schoolName, branchName, branchCode,
  onClear,
}: SubjectBrowserProps) {
  const [activeSemester, setActiveSemester] = useState(3)

  const semester = MOCK_SEMESTERS.find((s) => s.id === activeSemester)!
  const subjects = getSubjectsBySemester(schoolId, branchId, activeSemester)

  return (
    <div className="flex min-h-screen flex-col">
      <StatsBar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">

        {/* Selection breadcrumb + change link */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {schoolName}
              </span>
              <span className="text-muted-foreground/40">›</span>
              <span className="rounded border border-border bg-muted px-1.5 py-px font-mono text-xs font-semibold text-foreground">
                {branchCode}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {branchName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Select a semester and pick a subject to view past year questions.
            </p>
          </div>

          {/* Change selection */}
          <button
            onClick={onClear}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors duration-75 hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3" />
            Change
          </button>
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
        <div className="mb-5 flex items-center gap-3">
          <h2 className="text-base font-semibold text-foreground">
            Semester {activeSemester}
          </h2>
          {subjects.length > 0 && (
            <>
              <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {subjects.length} subjects
              </span>
              <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {semester.papers} papers
              </span>
            </>
          )}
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
            <p className="text-sm font-medium text-muted-foreground">
              No papers uploaded yet for this semester
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Papers for {branchCode} · Semester {activeSemester} will appear here once uploaded.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page — wraps content in Suspense (required for useSearchParams) ────────────

export default function DashboardPage() {
  return (
    <Suspense>
      <DashboardContent />
    </Suspense>
  )
}
