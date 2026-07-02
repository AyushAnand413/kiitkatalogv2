import Link from "next/link"
import {
  GraduationCap, FileText, Sparkles, BookOpen,
  ArrowRight, TrendingUp, Users, Target, MessageSquare,
  CheckCircle2, Brain, FlaskConical,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { cn } from "@/lib/utils"

// ── Data ──────────────────────────────────────────────────────────────────────

const STATS = [
  { value: "1,289+", label: "PYQs"         },
  { value: "58",     label: "Subjects"     },
  { value: "4.2k+",  label: "AI Solutions" },
  { value: "8",      label: "Semesters"    },
]

const TOOLS = [
  {
    icon: FileText,
    title: "PYQ Browser",
    description: "Search and filter every past paper by year, exam type, and topic. AI solutions load alongside each question.",
    href: "/subject/s3-1",
  },
  {
    icon: BookOpen,
    title: "Community Notes",
    description: "PDFs, PPTs, and handwritten notes from seniors — ranked by student upvotes, not upload date.",
    href: "/subject/s3-1/notes",
  },
  {
    icon: MessageSquare,
    title: "Subject AI Chat",
    description: "This feature is still being built and is currently unavailable.",
    href: undefined,
    comingSoon: true,
  },
  {
    icon: Target,
    title: "Practice Mode",
    description: "Real questions with a countdown timer. Get a full session breakdown and retry only what you missed.",
    href: "/subject/s3-1/practice",
  },
]

const POPULAR_SUBJECTS = [
  { name: "Object Oriented Programming",    code: "CS21001", papers: 32, id: "s3-1" },
  { name: "Data Structures",                code: "CS10002", papers: 34, id: "s2-2" },
  { name: "Design & Analysis of Algorithms",code: "CS21007", papers: 33, id: "s4-1" },
  { name: "Database Management Systems",    code: "CS21004", papers: 35, id: "s3-5" },
]

const BENEFITS = [
  {
    icon: CheckCircle2,
    title: "Real PYQs",
    description: "Every MID, END, and supplementary paper from 2019–2024. Searchable by topic, year, and exam type.",
  },
  {
    icon: Sparkles,
    title: "AI Solutions",
    description: "Structured, cited solutions from Gemini — not random internet answers. Each one linked back to the exact PYQ it answered.",
  },
  {
    icon: Brain,
    title: "Smart Revision",
    description: "Practice mode filters questions by topic, times each one, and queues up only what you got wrong.",
  },
  {
    icon: Users,
    title: "Student Contributions",
    description: "Upload papers and notes. The community votes up what's actually useful — junk sinks, good content rises.",
  },
  {
    icon: FlaskConical,
    title: "Scoped AI",
    description: "The chatbot is locked to one subject at a time. It can't hallucinate from another course's content.",
  },
]

const COMING_SOON = [
  { title: "Topic frequency analytics",    description: "Which topics appear most across years — visualised." },
  { title: "Personalised revision sets",   description: "Auto-generated question sets based on your weak areas." },
  { title: "Leaderboards & streaks",       description: "Competitive revision with your batch and branch." },
  { title: "Semester-wise prep tracking",  description: "See your coverage across all subjects in one place."  },
]

// ── Components ────────────────────────────────────────────────────────────────

function ToolCard({
  icon: Icon,
  title,
  description,
  href,
  comingSoon,
}: (typeof TOOLS)[number]) {
  const content = (
    <>
      <div className="flex size-8 items-center justify-center rounded-md bg-muted">
        <Icon className="size-4 text-primary" />
      </div>
      <div>
        <div className="mb-1 flex items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {comingSoon ? (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Under construction
            </span>
          ) : null}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </>
  )

  if (!href) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 opacity-70">
        {content}
      </div>
    )
  }

  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col gap-3 rounded-lg border border-border bg-card p-5",
        "transition-colors duration-75 hover:border-[#c3dfc9] hover:bg-accent",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      )}
    >
      {content}
    </Link>
  )
}

function SubjectCard({
  name,
  code,
  papers,
  id,
}: (typeof POPULAR_SUBJECTS)[number]) {
  return (
    <Link
      href={`/subject/${id}`}
      className={cn(
        "group flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900 p-4",
        "transition-colors duration-75 hover:border-primary/40 hover:bg-zinc-800",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
      )}
    >
      <p className="font-mono text-[11px] font-medium text-zinc-500">{code}</p>
      <h3 className="text-sm font-semibold leading-snug text-zinc-100">{name}</h3>
      <div className="mt-auto flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs text-zinc-500">
          <FileText className="size-3" />
          {papers} papers
        </span>
        <ArrowRight className="size-3.5 text-zinc-600 transition-transform duration-75 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  )
}

function BenefitItem({
  icon: Icon,
  title,
  description,
}: (typeof BENEFITS)[number]) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-md bg-muted">
        <Icon className="size-4 text-primary" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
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
            <ThemeToggle />
            <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Browse
            </Link>
            <Link href="/signin" className={buttonVariants({ size: "sm" })}>
              Sign in with KIIT
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">

        {/* ── 1. HERO ──────────────────────────────────────────────────────
             White canvas. Headline + sub + stats row + two CTAs.
             Stats are inline — no separate dark band needed.          ── */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28 lg:py-36">
            <div className="mx-auto max-w-2xl text-center">

              {/* Eyebrow */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-[#c3dfc9] bg-accent px-3 py-1.5">
                <span className="size-1.5 rounded-full bg-primary" />
                <span className="text-xs font-medium text-accent-foreground">
                  Free for all KIIT students
                </span>
              </div>

              {/* Headline — display-xxl: 48px / 700 / -0.02em */}
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[48px] lg:leading-[1.15] lg:tracking-[-0.02em]">
                Previous Year Questions,<br />
                <span className="text-primary">For You, For Free,</span><br />
                and practice-ready.
              </h1>

              {/* Sub — body-lg: 16px / 400 */}
              <p className="mb-10 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Stop searching across random drives and groups. Everything you need before exams — in one place.
              </p>

              {/* CTAs */}
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
                >
                  Start Browsing
                  <ArrowRight className="ml-2 size-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto")}
                >
                  Explore Subjects
                </Link>
              </div>

              {/* Stats row — inline, no dark band */}
              {/* <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {STATS.map((stat, i) => (
                  <span key={stat.label} className="flex items-center gap-1.5 text-sm">
                    <span className="font-semibold text-foreground">{stat.value}</span>
                    <span className="text-muted-foreground">{stat.label}</span>
                    {i < STATS.length - 1 && (
                      <span className="ml-1.5 text-border">·</span>
                    )}
                  </span>
                ))}
              </div> */}
            </div>
          </div>
        </section>

        {/* ── 2. FEATURES ──────────────────────────────────────────────────
             White. "Everything inside each subject."
             4 tool cards — clean, no badges, no "Try it" buttons.   ── */}
        {/* <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
            <div className="mb-10">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Study tools
              </p>
              <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground lg:text-3xl lg:tracking-[-0.01em]">
                Everything inside each subject
              </h2>
              <p className="text-sm text-muted-foreground">
                Open any subject to access all four tools in one place.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.map((tool) => (
                <ToolCard key={tool.title} {...tool} />
              ))}
            </div>
          </div>
        </section> */}

        {/* ── 3. SUBJECT SHOWCASE ──────────────────────────────────────────
             Zinc-950 dark band — polarity flip.
             High-contrast subject cards on dark chrome.              ── */}
        {/* <section className="border-y border-zinc-800 bg-zinc-950">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Most explored
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-50 lg:text-3xl lg:tracking-[-0.01em]">
                  Popular subjects
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Updated regularly with new PYQs, notes, and solutions.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="hidden items-center gap-1 text-sm font-medium text-primary transition-colors duration-75 hover:text-primary/80 sm:flex"
              >
                View all <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {POPULAR_SUBJECTS.map((subject) => (
                <SubjectCard key={subject.id} {...subject} />
              ))}
            </div>
            <div className="mt-6 sm:hidden">
              <Link
                href="/dashboard"
                className="flex items-center gap-1 text-sm font-medium text-primary"
              >
                View all subjects <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section> */}

        {/* ── 4. WHY ───────────────────────────────────────────────────────
             White. Borderless benefit grid — no card chrome.
             Linear/Vercel style: icon + title + one sentence.        ── */}
        {/* <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
            <div className="mb-12">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Why it works
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl lg:tracking-[-0.01em]">
                Built for exam prep, not clutter
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                No random Telegram forwards. No expired Google Drive links. No digging through
                50-person group chats at 2 AM.
              </p>
            </div>

           
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map((b) => (
                <BenefitItem key={b.title} {...b} />
              ))}
            </div>
          </div>
        </section> */}

        {/* ── 5. COMING SOON ───────────────────────────────────────────────
             Green-tinted band. Lightweight — just a list.            ── */}
        <section className="border-b border-[#c3dfc9] bg-accent/40">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">

              {/* Left — heading */}
              <div className="lg:w-64 lg:shrink-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary/70">
                  Coming soon
                </p>
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  More on the way
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  We&apos;re actively building. Here&apos;s what&apos;s next.
                </p>
              </div>

              {/* Right — items grid */}
              <div className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2">
                {COMING_SOON.map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. FINAL CTA ─────────────────────────────────────────────────
             Zinc-950 polarity flip.
             Outcome-focused headline, two CTAs.                      ── */}
        {/* <section className="bg-zinc-950">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="mb-3 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl sm:tracking-[-0.02em]">
                Stop searching across random drives and groups.
              </h2>
              <p className="mb-10 text-sm leading-relaxed text-zinc-400">
                Everything you need before exams — in one place.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
                >
                  Browse Subjects
                  <ArrowRight className="ml-2 size-4" />
                </Link>
                <Link
                  href="/signin"
                  className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-zinc-700 px-2.5 text-sm font-medium text-zinc-300 transition-colors duration-75 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:w-auto"
                >
                  Sign in with KIIT
                </Link>
              </div>
            </div>
          </div>
        </section> */}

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
              <span className="text-xs text-muted-foreground">
                Built by KIIT students, for KIIT students.
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link href="/dashboard" className="transition-colors duration-75 hover:text-foreground">Browse</Link>
              <Link href="/signin"    className="transition-colors duration-75 hover:text-foreground">Sign in</Link>
              <Link href="/health"    className="transition-colors duration-75 hover:text-foreground">Status</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}
