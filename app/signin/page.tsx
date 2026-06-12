import Link from "next/link"
import { GraduationCap, FileText, Sparkles, BookOpen, ShieldCheck } from "lucide-react"

// ── Google icon (inline SVG — lucide doesn't include brand icons) ────────────
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

// ── Left panel stats ─────────────────────────────────────────────────────────
const STATS = [
  { value: "1,289", label: "PYQ papers" },
  { value: "4.2k+", label: "AI solutions" },
  { value: "58", label: "subjects" },
  { value: "143", label: "contributors" },
]

const FEATURE_LINES = [
  { icon: FileText, text: "Every PYQ from Sem 1 to Sem 8" },
  { icon: Sparkles, text: "AI-generated, verified solutions" },
  { icon: BookOpen, text: "Community notes ranked by upvotes" },
]

// ── Floating subject chips (decorative) ─────────────────────────────────────
const SUBJECT_CHIPS = [
  "Data Structures", "OOP", "DBMS", "OS", "DAA",
  "CN", "Numerical Methods", "Compiler Design",
  "Machine Learning", "COA", "Discrete Maths", "TOC",
]

// ── Page ─────────────────────────────────────────────────────────────────────

export default function SignInPage() {
  return (
    <div className="flex min-h-screen">

      {/* ── Left panel — zinc-950 (polarity flip) ───────────────────────── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-foreground px-10 py-10 lg:flex lg:w-[52%]">

        {/* Floating subject chips — decorative background layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-wrap content-start gap-2 p-10 pt-32 opacity-[0.06]"
        >
          {Array.from({ length: 6 }).flatMap(() => SUBJECT_CHIPS).map((name, i) => (
            <span
              key={i}
              className="rounded-md border border-white px-2.5 py-1 text-xs font-medium text-white"
            >
              {name}
            </span>
          ))}
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="size-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">
            KIIT<span className="text-primary">Katalog</span>
          </span>
        </div>

        {/* Main copy */}
        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-white lg:text-4xl">
              Your semester.<br />
              <span className="text-primary">Fully covered.</span>
            </h1>
            <p className="text-sm leading-relaxed text-white/60">
              Everything a KIIT student needs before exams — PYQs, AI solutions,
              community notes, topic analytics, and practice mode.
            </p>
          </div>

          {/* Feature lines */}
          <ul className="space-y-3">
            {FEATURE_LINES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Icon className="size-3.5 text-primary" />
                </div>
                <span className="text-sm text-white/80">{text}</span>
              </li>
            ))}
          </ul>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-px overflow-hidden rounded-lg border border-white/10">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-0.5 bg-white/5 px-3 py-3">
                <span className="text-lg font-bold text-white">{s.value}</span>
                <span className="text-[10px] text-white/40">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <p className="relative z-10 text-xs text-white/30">
          Free for all KIIT students. No subscription required.
        </p>
      </div>

      {/* ── Right panel — white form ─────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">

        {/* Mobile logo */}
        <div className="mb-10 flex items-center gap-2 lg:hidden">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="size-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            KIIT<span className="text-primary">Katalog</span>
          </span>
        </div>

        {/* Form card */}
        <div className="w-full max-w-sm">

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Use your KIIT Google account to continue.
            </p>
          </div>

          {/* Google button — disabled until NextAuth is wired */}
          <div className="group relative">
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground shadow-sm opacity-60"
            >
              <GoogleIcon className="size-4 shrink-0" />
              Continue with Google
            </button>
            <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-2.5 py-1 text-xs text-muted-foreground opacity-0 shadow-md transition-opacity duration-75 group-hover:opacity-100">
              Authentication coming soon
            </span>
          </div>

          {/* Domain restriction notice */}
          <div className="mt-5 flex items-start gap-2.5 rounded-md border border-border bg-muted/40 px-4 py-3">
            <ShieldCheck className="mt-px size-3.5 shrink-0 text-primary" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Only{" "}
              <span className="font-mono font-medium text-foreground">
                @kiit.ac.in
              </span>{" "}
              accounts are permitted. Faculty and admin access is managed
              separately via a whitelist.
            </p>
          </div>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Browse without sign-in */}
          <Link
            href="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Browse as guest
          </Link>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            Guest access is read-only. Sign in to upvote, contribute, and use
            the AI chatbot.
          </p>
        </div>

        {/* Footer */}
        <p className="mt-16 text-xs text-muted-foreground">
          Built by KIIT students.{" "}
          <Link href="/" className="text-primary hover:underline transition-colors duration-75">
            Back to home
          </Link>
        </p>
      </div>

    </div>
  )
}
