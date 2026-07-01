import Link from "next/link"
import { GraduationCap, FileText, Sparkles, BookOpen, ShieldCheck } from "lucide-react"
import { SignInButton } from "./sign-in-button"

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

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>
}) {
  const params = await searchParams
  const rawCallbackUrl = params.callbackUrl
  const callbackUrl = Array.isArray(rawCallbackUrl)
    ? rawCallbackUrl[0] ?? "/dashboard"
    : rawCallbackUrl ?? "/dashboard"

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

          <SignInButton callbackUrl={callbackUrl} />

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
