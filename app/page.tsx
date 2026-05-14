import Link from "next/link"
import {
  GraduationCap, FileText, Sparkles, BookOpen,
  ArrowRight, TrendingUp, Users, Target, MessageSquare,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// ── Static data ───────────────────────────────────────────────────────────────

const STATS = [
  { value: "1,289", label: "PYQ Papers"   },
  { value: "58",    label: "Subjects"     },
  { value: "4.2k+", label: "AI Solutions" },
  { value: "8",     label: "Semesters"    },
]

// Four core tools — each links to a real subject page tab
const TOOLS = [
  {
    icon: FileText,
    label: "PYQs",
    href: "/subject/s3-1",
    title: "PYQ Browser",
    description: "Filter by year, exam type, and topic. Click any question to read the AI solution alongside.",
    badge: "Live",
  },
  {
    icon: BookOpen,
    label: "Notes",
    href: "/subject/s3-1/notes",
    title: "Community Notes",
    description: "PDF, PPT, and handwritten notes uploaded by students — ranked by upvotes.",
    badge: "Live",
  },
  {
    icon: MessageSquare,
    label: "Chat",
    href: "/subject/s3-1/chat",
    title: "AI Chatbot",
    description: "Ask anything about a subject. Subject-scoped RAG search — no hallucinations from other courses.",
    badge: "Live",
  },
  {
    icon: Target,
    label: "Practice",
    href: "/subject/s3-1/practice",
    title: "Practice Mode",
    description: "Topic-filtered questions, per-question timer, reveal-then-judge flow. Retry only the ones you missed.",
    badge: "Live",
  },
]

const FEATURES = [
  {
    icon: FileText,
    title: "Previous Year Questions",
    description: "Every MID, END, and supplementary paper from 2019–2024 — searchable and filterable.",
  },
  {
    icon: Sparkles,
    title: "AI-Generated Solutions",
    description: "Structured, verified solutions from Gemini Flash, cited back to the exact PYQ that prompted them.",
  },
  {
    icon: BookOpen,
    title: "Community Notes",
    description: "PPTs, PDFs, and handwritten notes uploaded by seniors — sorted by upvotes so the best floats up.",
  },
  {
    icon: MessageSquare,
    title: "Subject AI Chat",
    description: "RAG chatbot scoped strictly to one subject. Asks your question, cites which PYQs it pulled from.",
  },
  {
    icon: Target,
    title: "Practice Mode",
    description: "Quiz yourself on real PYQs with a countdown timer. Session ends with a full breakdown and retry queue.",
  },
  {
    icon: TrendingUp,
    title: "Topic Analytics",
    description: "See exactly which topics repeat across years — coming soon.",
  },
]

const POPULAR_SUBJECTS = [
  { name: "Object Oriented Programming",      code: "CS21001", papers: 32, id: "s3-1" },
  { name: "Data Structures",                   code: "CS10002", papers: 34, id: "s2-2" },
  { name: "Design & Analysis of Algorithms",   code: "CS21007", papers: 33, id: "s4-1" },
  { name: "Database Management Systems",       code: "CS21004", papers: 35, id: "s3-5" },
]

// ── Components ────────────────────────────────────────────────────────────────

function ToolCard({
  icon: Icon,
  title,
  description,
  href,
  badge,
}: (typeof TOOLS)[number]) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col gap-3 rounded-lg border border-border bg-card p-5",
        "transition-colors duration-75 hover:border-[#c3dfc9] hover:bg-accent",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex size-8 items-center justify-center rounded-md bg-muted">
          <Icon className="size-4 text-primary" />
        </div>
        <span className="rounded border border-[#c3dfc9] bg-accent px-1.5 py-px text-[10px] font-semibold text-primary">
          {badge}
        </span>
      </div>
      <div>
        <h3 className="mb-1 text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="mt-auto flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity duration-75 group-hover:opacity-100">
        Try it <ArrowRight className="size-3" />
      </div>
    </Link>
  )
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: (typeof FEATURES)[number]) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-3 flex size-8 items-center justify-center rounded-md bg-accent">
        <Icon className="size-4 text-primary" />
      </div>
      <h3 className="mb-1.5 text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">

      {/* ── Navbar ───────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary">
              <GraduationCap className="size-4 text-primary-foreground" />
            </div>
            <span className="font-semibold tracking-tight">
              KIIT<span className="text-primary">Katalog</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Browse PYQs
            </Link>
            <Link href="/signin" className={buttonVariants({ size: "sm" })}>
              Sign in with KIIT
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:py-32">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-[#c3dfc9] bg-accent px-3 py-1.5">
                <span className="size-1.5 rounded-full bg-primary" />
                <span className="text-xs font-medium text-accent-foreground">
                  Open for all KIIT students
                </span>
              </div>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[52px] lg:leading-[1.15]">
                Every KIIT PYQ.<br />
                <span className="text-primary">One place.</span>
              </h1>
              <p className="mb-8 text-base leading-relaxed text-muted-foreground sm:text-lg">
                PYQs, AI solutions, community notes, subject chat, and practice mode —
                everything a KIIT student needs before exams.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}>
                  Browse PYQs
                  <ArrowRight className="ml-2 size-4" />
                </Link>
                <Link href="/signin" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto")}>
                  Sign in with KIIT
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Stats — zinc-950 polarity flip ──────────────────────────── */}
        <section className="border-b border-border bg-foreground">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-wrap items-center justify-center divide-x divide-white/10">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-0.5 px-6 py-5">
                  <span className="text-2xl font-bold tracking-tight text-background">{stat.value}</span>
                  <span className="text-xs text-white/50">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Four tools — white ───────────────────────────────────────── */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Four tools, one subject
              </p>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Everything lives under each subject
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick any subject from the dashboard to access all four tools below.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.map((tool) => (
                <ToolCard key={tool.title} {...tool} />
              ))}
            </div>
          </div>
        </section>

        {/* ── Popular subjects — green-tinted ─────────────────────────── */}
        <section className="border-b border-[#c3dfc9] bg-accent/40">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary/70">
                  Popular right now
                </p>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Most browsed subjects
                </h2>
              </div>
              <Link
                href="/dashboard"
                className="flex items-center gap-1 text-sm font-medium text-primary transition-colors duration-75 hover:underline"
              >
                View all <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {POPULAR_SUBJECTS.map((subject) => (
                <Link
                  key={subject.id}
                  href={`/subject/${subject.id}`}
                  className={cn(
                    "group flex flex-col gap-3 rounded-lg border border-border bg-card p-4",
                    "transition-colors duration-75 hover:border-[#c3dfc9] hover:bg-background",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  )}
                >
                  <p className="font-mono text-[11px] font-medium text-muted-foreground">{subject.code}</p>
                  <h3 className="text-sm font-semibold leading-snug text-foreground">{subject.name}</h3>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <FileText className="size-3" />
                      {subject.papers} papers
                    </span>
                    <ArrowRight className="size-3.5 text-muted-foreground/50 transition-transform duration-75 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── All features — white ─────────────────────────────────────── */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 text-center">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                What&apos;s inside
              </p>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Everything you need before exams
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <FeatureCard key={f.title} {...f} />
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA — zinc-950 polarity flip ────────────────────────────── */}
        <section className="bg-foreground">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="mb-4 text-2xl font-bold tracking-tight text-background sm:text-3xl">
                Start browsing. It&apos;s free.
              </h2>
              <p className="mb-8 text-sm leading-relaxed text-white/60">
                Sign in with your KIIT Google account — or browse as a guest.
                No payment, no waitlist.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link href="/signin" className={buttonVariants({ size: "lg" })}>
                  Sign in with KIIT
                  <ArrowRight className="ml-2 size-4" />
                </Link>
                <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-white/20 text-white hover:bg-white/10 hover:text-white")}>
                  Browse as guest
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-primary">
                <GraduationCap className="size-3.5 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold tracking-tight">
                KIIT<span className="text-primary">Katalog</span>
              </span>
              <Separator orientation="vertical" className="h-4" />
              <span className="text-xs text-muted-foreground">Built by KIIT students, for KIIT students.</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link href="/dashboard" className="transition-colors duration-75 hover:text-foreground">Browse</Link>
              <Link href="/signin"    className="transition-colors duration-75 hover:text-foreground">Sign in</Link>
              <Link href="/health"   className="transition-colors duration-75 hover:text-foreground">Status</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}
