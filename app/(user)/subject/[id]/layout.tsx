import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft, ChevronRight, FileText, BookOpen, Sparkles } from 'lucide-react'
import { SubjectTabs } from '@/components/subject/subject-tabs'
import dbConnect from '@/lib/mongodb'
import { Subject, Semester, Paper, Question } from '@/models'

// Shared header + tab bar for all subject sub-pages (PYQs, Notes, etc.).
// Next.js 16 Server Component — params is a Promise. It is passed down and awaited inside Suspense boundaries to avoid blocking the route.

interface SubjectLayoutProps {
  params: Promise<{ id: string }>
  children: React.ReactNode
}

async function getSubjectMeta(id: string) {
  try {
    await dbConnect()

    const subject = await Subject.findById(id).lean()
    const semester = await Semester.findOne({ subject_ids: id }).lean()
    const papers = await Paper.find({ subject_id: id }).lean()

    let questionCount = 0
    let solutionCount = 0
    let years: number[] = []

    if (papers.length > 0) {
      years = papers.map((p) => p.year)
      
      const paperIds = papers.map((p) => p._id)
      const questions = await Question.find({ paper_id: { $in: paperIds } }).lean()
      
      questionCount = questions.length
      solutionCount = questions.filter((q) => q.solution_id).length
    }

    return {
      code: subject?.admin_name ?? id,
      name: subject?.display_name ?? 'Subject',
      semester: semester?.semester_number ?? 0,
      totalPapers: papers.length,
      totalQuestions: questionCount,
      totalSolutions: solutionCount,
      years: years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : '—',
    }
  } catch (error: any) {
    console.error("Failed to fetch metadata:", error)
    return {
      code: id,
      name: 'Subject',
      semester: 0,
      totalPapers: 0,
      totalQuestions: 0,
      totalSolutions: 0,
      years: '—',
    }
  }
}

async function SubjectHeader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const meta = await getSubjectMeta(id)

  return (
    <div className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8">

        <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 transition-colors duration-75 hover:text-foreground"
          >
            <ArrowLeft className="size-3" />
            Dashboard
          </Link>
          <ChevronRight className="size-3" />
          <span className="font-medium text-foreground">{meta.name}</span>
        </nav>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          {/* <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {meta.code}
              </span>
              <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                Sem {meta.semester}
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {meta.name}
            </h1>
          </div> */}

          {/* <div className="flex flex-wrap gap-x-6 gap-y-1">
            {[
              { icon: FileText, value: meta.totalPapers,                    label: 'papers'    },
              { icon: BookOpen, value: meta.totalQuestions,                  label: 'questions' },
              { icon: Sparkles, value: meta.totalSolutions,                  label: 'solutions' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-muted-foreground">
                <Icon className="size-3.5 text-primary" />
                <span className="text-sm font-semibold text-foreground">{value}</span>
                <span className="text-xs">{label}</span>
              </div>
            ))}
          </div> */}
        </div>
      </div>
    </div>
  )
}

function SubjectHeaderSkeleton() {
  return (
    <div className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8">
        <div className="mb-3 flex items-center gap-1.5">
          <div className="h-4 w-16 rounded bg-muted animate-pulse" />
          <div className="h-4 w-4 rounded bg-muted animate-pulse" />
          <div className="h-4 w-24 rounded bg-muted animate-pulse" />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="h-8 w-48 rounded bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  )
}

export default function SubjectLayout({ params, children }: SubjectLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">

      {/* ── Subject header ───────────────────────────────────────────────── */}
      <Suspense fallback={<SubjectHeaderSkeleton />}>
        <SubjectHeader params={params} />
      </Suspense>

      {/* ── Tab bar — sticky below navbar ────────────────────────────────── */}
      {/* TODO Enable the Tab Bar when other tab's functionality is ready */}
      {/* Note: Since params is now a Promise and we aren't awaiting it in the layout, */}
      {/* you'll need to wrap SubjectTabs in a component that awaits params, or use React.use() */}
      {/* <div className="sticky top-14 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SubjectTabs id={id} />
        </div>
      </div> */}

      {/* ── Page content ─────────────────────────────────────────────────── */}
      {children}
    </div>
  )
}
