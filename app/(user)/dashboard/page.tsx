"use client"

import Link from "next/link"
import { useState } from "react"
import { FileText, TrendingUp, ChevronRight, BookOpen } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// ── Mock data (replace with DB fetch once backend wired) ────────────────────

const SEMESTERS = [
  { id: 1, label: "S1", subjects: 8, papers: 186 },
  { id: 2, label: "S2", subjects: 7, papers: 172 },
  { id: 3, label: "S3", subjects: 8, papers: 224 },
  { id: 4, label: "S4", subjects: 8, papers: 198 },
  { id: 5, label: "S5", subjects: 7, papers: 165 },
  { id: 6, label: "S6", subjects: 6, papers: 143 },
  { id: 7, label: "S7", subjects: 5, papers: 112 },
  { id: 8, label: "S8", subjects: 4, papers: 89 },
]

const SUBJECTS_BY_SEMESTER: Record<
  number,
  {
    id: string
    code: string
    name: string
    papers: number
    years: string
    examTypes: ("MID" | "END" | "SUPPLE")[]
    trending?: boolean
  }[]
> = {
  1: [
    { id: "s1-1", code: "MA10001", name: "Mathematics I", papers: 28, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s1-2", code: "PH10001", name: "Engineering Physics", papers: 24, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s1-3", code: "CH10001", name: "Engineering Chemistry", papers: 22, years: "2019–2024", examTypes: ["END"] },
    { id: "s1-4", code: "CS10001", name: "Programming in C", papers: 31, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s1-5", code: "ME10001", name: "Engineering Mechanics", papers: 20, years: "2020–2024", examTypes: ["END"] },
    { id: "s1-6", code: "EE10001", name: "Basic Electrical Eng.", papers: 25, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s1-7", code: "CE10001", name: "Engineering Drawing", papers: 18, years: "2020–2024", examTypes: ["END"] },
    { id: "s1-8", code: "HU10001", name: "Professional Communication", papers: 18, years: "2021–2024", examTypes: ["MID", "END"] },
  ],
  2: [
    { id: "s2-1", code: "MA10002", name: "Mathematics II", papers: 26, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s2-2", code: "CS10002", name: "Data Structures", papers: 34, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s2-3", code: "CS10003", name: "Digital Electronics", papers: 22, years: "2020–2024", examTypes: ["END"] },
    { id: "s2-4", code: "CS10004", name: "Discrete Mathematics", papers: 30, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s2-5", code: "EE10002", name: "Electronic Circuits", papers: 24, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s2-6", code: "ME10002", name: "Thermodynamics", papers: 20, years: "2020–2024", examTypes: ["END"] },
    { id: "s2-7", code: "HU10002", name: "Economics for Engineers", papers: 16, years: "2021–2024", examTypes: ["MID", "END"] },
  ],
  3: [
    { id: "s3-1", code: "CS21001", name: "Object Oriented Programming", papers: 32, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s3-2", code: "CS21002", name: "Computer Organization & Architecture", papers: 26, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s3-3", code: "CS21003", name: "Operating Systems", papers: 29, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s3-4", code: "MA21001", name: "Numerical Methods", papers: 24, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s3-5", code: "CS21004", name: "Database Management Systems", papers: 35, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s3-6", code: "CS21005", name: "Computer Networks", papers: 28, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s3-7", code: "CS21006", name: "Software Engineering", papers: 22, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s3-8", code: "HU21001", name: "Technical Writing", papers: 14, years: "2021–2024", examTypes: ["END"] },
  ],
  4: [
    { id: "s4-1", code: "CS21007", name: "Design & Analysis of Algorithms", papers: 33, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s4-2", code: "CS21008", name: "Theory of Computation", papers: 27, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s4-3", code: "CS21009", name: "Compiler Design", papers: 24, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s4-4", code: "CS21010", name: "Computer Graphics", papers: 20, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s4-5", code: "MA21002", name: "Probability & Statistics", papers: 26, years: "2019–2024", examTypes: ["MID", "END"] },
    { id: "s4-6", code: "CS21011", name: "Microprocessors", papers: 22, years: "2020–2024", examTypes: ["END"] },
    { id: "s4-7", code: "CS21012", name: "Web Technology", papers: 22, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s4-8", code: "HU21002", name: "Environmental Science", papers: 14, years: "2021–2024", examTypes: ["END"] },
  ],
  5: [
    { id: "s5-1", code: "CS31001", name: "Artificial Intelligence", papers: 28, years: "2019–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s5-2", code: "CS31002", name: "Machine Learning", papers: 24, years: "2020–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s5-3", code: "CS31003", name: "Information Security", papers: 22, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s5-4", code: "CS31004", name: "Distributed Systems", papers: 20, years: "2020–2024", examTypes: ["MID", "END"] },
    { id: "s5-5", code: "CS31005", name: "Cloud Computing", papers: 18, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s5-6", code: "CS31006", name: "Mobile Application Development", papers: 20, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s5-7", code: "HU31001", name: "Management Science", papers: 14, years: "2021–2024", examTypes: ["MID", "END"] },
  ],
  6: [
    { id: "s6-1", code: "CS31007", name: "Natural Language Processing", papers: 20, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s6-2", code: "CS31008", name: "Deep Learning", papers: 18, years: "2022–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s6-3", code: "CS31009", name: "Big Data Analytics", papers: 16, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s6-4", code: "CS31010", name: "Internet of Things", papers: 18, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s6-5", code: "CS31011", name: "Software Testing", papers: 15, years: "2021–2024", examTypes: ["MID", "END"] },
    { id: "s6-6", code: "HU31002", name: "Entrepreneurship", papers: 12, years: "2022–2024", examTypes: ["END"] },
  ],
  7: [
    { id: "s7-1", code: "CS41001", name: "Blockchain Technology", papers: 14, years: "2022–2024", examTypes: ["MID", "END"] },
    { id: "s7-2", code: "CS41002", name: "DevOps & CI/CD", papers: 12, years: "2022–2024", examTypes: ["MID", "END"] },
    { id: "s7-3", code: "CS41003", name: "Quantum Computing", papers: 10, years: "2023–2024", examTypes: ["END"] },
    { id: "s7-4", code: "CS41004", name: "Computer Vision", papers: 16, years: "2022–2024", examTypes: ["MID", "END"], trending: true },
    { id: "s7-5", code: "CS41005", name: "Reinforcement Learning", papers: 14, years: "2022–2024", examTypes: ["MID", "END"] },
  ],
  8: [
    { id: "s8-1", code: "CS41006", name: "Project Management", papers: 12, years: "2022–2024", examTypes: ["MID", "END"] },
    { id: "s8-2", code: "CS41007", name: "Ethics in AI", papers: 10, years: "2023–2024", examTypes: ["END"] },
    { id: "s8-3", code: "CS41008", name: "Research Methodology", papers: 14, years: "2022–2024", examTypes: ["MID", "END"] },
    { id: "s8-4", code: "CS41009", name: "Major Project", papers: 8, years: "2022–2024", examTypes: ["END"] },
  ],
}

// ── Sub-components ──────────────────────────────────────────────────────────

function ExamBadge({ type }: { type: "MID" | "END" | "SUPPLE" }) {
  const styles = {
    MID: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900",
    END: "bg-accent text-accent-foreground border-[#c3dfc9] dark:border-green-900",
    SUPPLE: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900",
  }
  return (
    <span className={cn("rounded border px-1.5 py-px text-[10px] font-medium leading-none", styles[type])}>
      {type}
    </span>
  )
}

function SubjectCard({
  subject,
}: {
  subject: NonNullable<(typeof SUBJECTS_BY_SEMESTER)[number]>[number]
}) {
  return (
    <Link
      href={`/subject/${subject.id}`}
      className="group relative flex flex-col gap-3 rounded-lg border border-border bg-card p-4 transition-colors duration-75 hover:border-[#c3dfc9] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {/* Trending indicator */}
      {subject.trending && (
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded border border-[#c3dfc9] bg-accent px-1.5 py-px text-[10px] font-medium text-accent-foreground">
          <TrendingUp className="size-2.5" />
          Hot
        </span>
      )}

      {/* Code */}
      <p className="font-mono text-[11px] font-medium text-muted-foreground">
        {subject.code}
      </p>

      {/* Name */}
      <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
        {subject.name}
      </h3>

      {/* Exam type badges */}
      <div className="flex flex-wrap gap-1">
        {subject.examTypes.map((type) => (
          <ExamBadge key={type} type={type} />
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <FileText className="size-3.5" />
          <span className="text-xs font-medium">{subject.papers} papers</span>
          <span className="text-xs text-muted-foreground/60">· {subject.years}</span>
        </div>
        <ChevronRight className="size-3.5 text-muted-foreground/50 transition-transform duration-75 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  )
}

// ── Stats bar ───────────────────────────────────────────────────────────────

const PLATFORM_STATS = [
  { label: "Total papers", value: "1,289" },
  { label: "Subjects", value: "58" },
  { label: "AI solutions", value: "4.2k" },
  { label: "Contributors", value: "143" },
]

function StatsBar() {
  return (
    <div className="border-b border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-2.5 sm:px-8">
        {PLATFORM_STATS.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{stat.value}</span>
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [activeSemester, setActiveSemester] = useState(3)

  const semester = SEMESTERS.find((s) => s.id === activeSemester)!
  const subjects = SUBJECTS_BY_SEMESTER[activeSemester] ?? []

  return (
    <div className="flex min-h-screen flex-col">
      <StatsBar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">

        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Browse PYQs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Select your semester and pick a subject to view past year questions and solutions.
          </p>
        </div>

        {/* Semester selector */}
        <div className="mb-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Semester
          </p>
          <div className="flex flex-wrap gap-2">
            {SEMESTERS.map((sem) => (
              <button
                key={sem.id}
                onClick={() => setActiveSemester(sem.id)}
                className={cn(
                  "flex h-9 min-w-[52px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  activeSemester === sem.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                {sem.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active semester summary */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-foreground">
              Semester {activeSemester}
            </h2>
            <div className="flex items-center gap-2">
              <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {semester.subjects} subjects
              </span>
              <span className="rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {semester.papers} papers
              </span>
            </div>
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {subjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>

        {/* Empty state */}
        {subjects.length === 0 && (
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
