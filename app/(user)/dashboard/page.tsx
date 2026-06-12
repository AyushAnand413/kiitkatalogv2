'use client'

import { Suspense, useEffect, useState, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { BookOpen, X } from 'lucide-react'
import { StatsBar } from '@/components/dashboard/stats-bar'
import { SemesterTabs } from '@/components/dashboard/semester-tabs'
import { SubjectCard } from '@/components/dashboard/subject-card'
import { SchoolSelector } from '@/components/dashboard/school-selector'
import { BranchSelector } from '@/components/dashboard/branch-selector'
import type { ISemesterDoc } from '@/lib/mock/semesters'
import {
  buildSchoolList,
  buildBranchList,
  getSchoolMeta,
  getBranchMeta,
} from '@/lib/mock/schools'
import type { ISubjectCard } from '@/lib/mock/subjects'
import { fetchSemesters, fetchSubjectsForSemester } from '@/lib/api-client'

// ── DashboardPage ─────────────────────────────────────────────────────────────
// Navigation flow (matches diagram):
//
//   1. On load → load all semesters (GET /api/semesters)
//   2. Frontend constructs navigation tree:  school → branch → semester tabs
//   3. Screen 1 — school picker  (unique schools derived from semester table)
//   4. Screen 2 — branch picker  (unique branches for selected school)
//   5. Screen 3 — semester tabs  (active semesters for selected school+branch)
//   6. Selecting a tab → load subjects  (getSubjectsForSemester / GET /api/semesters/:id/subjects)
//
// URL params store school + branch so the URL is shareable and back works.
// Semester tab selection is kept as local state (ephemeral per visit).

// ── Inner content — uses useSearchParams (needs Suspense wrapper) ─────────────

function DashboardContent() {
  const searchParams = useSearchParams()
  const router       = useRouter()

  const school = searchParams.get('school') ?? ''
  const branch = searchParams.get('branch') ?? ''
  const [semesters, setSemesters] = useState<ISemesterDoc[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true

    fetchSemesters()
      .then((data) => {
        if (!alive) return
        setSemesters(data.filter((s) => s.is_active))
        setError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setError(error.message ?? 'Failed to load semesters')
      })
      .finally(() => {
        if (alive) setIsLoading(false)
      })

    return () => { alive = false }
  }, [])

  // ── Build navigation tree from the semester table ─────────────────────────
  const uniqueSchools   = useMemo(
    () => [...new Set(semesters.map((s) => s.school))],
    [semesters]
  )
  const uniqueBranches  = useMemo(
    () => [...new Set(semesters.filter((s) => s.school === school).map((s) => s.branch))],
    [semesters, school]
  )

  // Branch count per school for the school card display
  const branchCountBySchool = useMemo(() =>
    Object.fromEntries(
      uniqueSchools.map((s) => [
        s,
        new Set(semesters.filter((sem) => sem.school === s).map((sem) => sem.branch)).size,
      ])
    ),
  [uniqueSchools, semesters])

  const schoolList  = useMemo(
    () => buildSchoolList(uniqueSchools, branchCountBySchool),
    [uniqueSchools, branchCountBySchool]
  )
  const branchList  = useMemo(
    () => buildBranchList(uniqueBranches),
    [uniqueBranches]
  )

  const schoolMeta  = school ? getSchoolMeta(school) : undefined
  const branchMeta  = branch ? getBranchMeta(branch)  : undefined

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 text-sm text-muted-foreground sm:px-8">
        Loading semesters...
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 text-sm text-destructive sm:px-8">
        {error}
      </div>
    )
  }

  // ── Screen 1: school not yet selected ────────────────────────────────────
  if (!school || !schoolMeta) {
    return (
      <SchoolSelector
        schools={schoolList}
        onSelect={(s) => router.push(`/dashboard?school=${s}`)}
      />
    )
  }

  // ── Screen 2: branch not yet selected ────────────────────────────────────
  if (!branch || !branchMeta) {
    return (
      <BranchSelector
        school={schoolMeta}
        branches={branchList}
        onSelect={(b) => router.push(`/dashboard?school=${school}&branch=${b}`)}
        onBack={() => router.push('/dashboard')}
      />
    )
  }

  // ── Screen 3: semester browser ────────────────────────────────────────────
  return (
    <SubjectBrowser
      school={school}
      branch={branch}
      schoolShortName={schoolMeta.shortName}
      branchDisplayName={branchMeta.displayName}
      branchCode={branchMeta.branch}
      semesters={semesters}
      onClear={() => router.push('/dashboard')}
    />
  )
}

// ── SubjectBrowser — semester tabs + subject grid ──────────────────────────────

interface SubjectBrowserProps {
  school:            string
  branch:            string
  schoolShortName:   string
  branchDisplayName: string
  branchCode:        string
  semesters:         ISemesterDoc[]
  onClear:           () => void
}

function SubjectBrowser({
  school, branch,
  schoolShortName, branchDisplayName, branchCode,
  semesters: allSemesters,
  onClear,
}: SubjectBrowserProps) {
  // Semesters for this exact (school, branch) — filtered & sorted by semester_number.
  // Mirrors: GET /api/semesters?school=SCSE&branch=CSE (already done by parent).
  const semesters = useMemo(
    () => allSemesters
      .filter((s) => s.school === school && s.branch === branch && s.is_active)
      .sort((a, b) => a.semester_number - b.semester_number),
    [allSemesters, school, branch]
  )

  // Active semester key is the semester._id (MongoDB ObjectId in production),
  // not the semester_number. This is passed directly to the subjects fetch.
  const [activeSemId, setActiveSemId] = useState<string>(semesters[0]?._id ?? '')
  const [subjects, setSubjects] = useState<ISubjectCard[]>([])
  const [subjectsLoading, setSubjectsLoading] = useState(false)
  const [subjectsError, setSubjectsError] = useState<string | null>(null)

  useEffect(() => {
    setActiveSemId(semesters[0]?._id ?? '')
  }, [semesters])

  const activeSem = semesters.find((s) => s._id === activeSemId)

  // Mirrors: GET /api/semesters/:semesterId/subjects
  useEffect(() => {
    if (!activeSemId) {
      setSubjects([])
      return
    }

    let alive = true
    setSubjectsLoading(true)

    fetchSubjectsForSemester(activeSemId)
      .then((data) => {
        if (!alive) return
        setSubjects(data)
        setSubjectsError(null)
      })
      .catch((error: any) => {
        if (!alive) return
        setSubjects([])
        setSubjectsError(error.message ?? 'Failed to load subjects')
      })
      .finally(() => {
        if (alive) setSubjectsLoading(false)
      })

    return () => { alive = false }
  }, [activeSemId])

  return (
    <div className="flex min-h-screen flex-col">
      <StatsBar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">

        {/* Breadcrumb + change button */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {schoolShortName}
              </span>
              <span className="text-muted-foreground/40">›</span>
              <span className="rounded border border-border bg-muted px-1.5 py-px font-mono text-xs font-semibold text-foreground">
                {branchCode}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {branchDisplayName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Select a semester and pick a subject to view past year questions.
            </p>
          </div>

          <button
            onClick={onClear}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors duration-75 hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3" />
            Change
          </button>
        </div>

        {/* Semester tab row — only active semesters for this school+branch */}
        {semesters.length > 0 ? (
          <div className="mb-6">
            <SemesterTabs
              semesters={semesters}
              activeId={activeSemId}
              onChange={setActiveSemId}
            />
          </div>
        ) : (
          <p className="mb-6 text-sm text-muted-foreground">
            No active semesters found for this branch.
          </p>
        )}

        {/* Active semester summary */}
        {activeSem && (
          <div className="mb-5 flex items-center gap-3">
            <h2 className="text-base font-semibold text-foreground">
              Semester {activeSem.semester_number}
            </h2>
            {subjects.length > 0 && (
              <>
                <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {subjects.length} subjects
                </span>
                <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {activeSem.paperCount} papers
                </span>
              </>
            )}
          </div>
        )}

        {/* Subject grid */}
        {subjectsLoading ? (
          <div className="rounded-lg border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
            Loading subjects...
          </div>
        ) : subjectsError ? (
          <div className="rounded-lg border border-dashed border-border py-16 text-center text-sm text-destructive">
            {subjectsError}
          </div>
        ) : subjects.length > 0 ? (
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
              Papers for {branchCode} · Semester {activeSem?.semester_number} will appear here once uploaded.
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
