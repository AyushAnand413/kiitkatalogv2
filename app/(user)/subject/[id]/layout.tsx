import Link from 'next/link'
import { headers } from 'next/headers'
import { ArrowLeft, ChevronRight, FileText, BookOpen, Sparkles } from 'lucide-react'
import { SubjectTabs } from '@/components/subject/subject-tabs'

// ── SubjectLayout ─────────────────────────────────────────────────────────────
// Shared header + tab bar for all subject sub-pages (PYQs, Notes, etc.).
// Server Component — params is awaited directly.

interface SubjectLayoutProps {
  params: Promise<{ id: string }>
  children: React.ReactNode
}

interface ApiResponse<T> {
  success: boolean
  data?: T
}

interface ApiPaper {
  _id: string
  year: number
  subject_id?: { display_name?: string; admin_name?: string } | string
  question_ids?: { solution_id?: string | null }[]
}

async function getSubjectMeta(id: string) {
  try {
    const h = await headers()
    const host = h.get('host')
    const protocol = h.get('x-forwarded-proto') ?? 'http'
    const baseUrl = `${protocol}://${host}`
    const papersRes = await fetch(`${baseUrl}/api/subjects/${id}/papers`, { cache: 'no-store' })
    const papersJson = (await papersRes.json()) as ApiResponse<ApiPaper[]>
    const papers = papersJson.success ? (papersJson.data ?? []) : []
    const detailed = await Promise.all(
      papers.map(async (paper) => {
        const res = await fetch(`${baseUrl}/api/papers/${paper._id}`, { cache: 'no-store' })
        const json = (await res.json()) as ApiResponse<ApiPaper>
        return json.success ? json.data : null
      })
    )
    const questionCount = detailed.reduce((sum, paper) => sum + (paper?.question_ids?.length ?? 0), 0)
    const solutionCount = detailed.reduce(
      (sum, paper) => sum + (paper?.question_ids?.filter((q) => Boolean(q.solution_id)).length ?? 0),
      0
    )
    const subject = detailed.find((paper) => typeof paper?.subject_id === 'object')?.subject_id
    const years = papers.map((paper) => paper.year)

    return {
      code: typeof subject === 'object' ? (subject.admin_name ?? id) : id,
      name: typeof subject === 'object' ? (subject.display_name ?? 'Subject') : 'Subject',
      semester: 0,
      totalPapers: papers.length,
      totalQuestions: questionCount,
      totalSolutions: solutionCount,
      years: years.length > 0 ? `${Math.min(...years)}–${Math.max(...years)}` : '—',
    }
  } catch (error: any) {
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

export default async function SubjectLayout({ params, children }: SubjectLayoutProps) {
  const { id } = await params

  const meta = await getSubjectMeta(id)

  return (
    <div className="flex min-h-screen flex-col">

      {/* ── Subject header ───────────────────────────────────────────────── */}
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
            <div>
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
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-1">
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
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab bar — sticky below navbar ────────────────────────────────── */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SubjectTabs id={id} />
        </div>
      </div>

      {/* ── Page content ─────────────────────────────────────────────────── */}
      {children}
    </div>
  )
}
