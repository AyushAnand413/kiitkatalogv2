"use client"

import Link from "next/link"
import { signOut } from "next-auth/react"
import { FileText, Sparkles, BookOpen, ShieldCheck } from "lucide-react"
import { SignInButton } from "./sign-in-button"
import { useSignInAuthUser } from "./auth-context"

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
  "Data Structures",
  "OOP",
  "DBMS",
  "OS",
  "DAA",
  "CN",
  "Numerical Methods",
  "Compiler Design",
  "Machine Learning",
  "COA",
  "Discrete Maths",
  "TOC",
]

interface SignInPageContentProps {
  callbackUrl: string
}

export function SignInPageContent({ callbackUrl }: SignInPageContentProps) {
  const user = useSignInAuthUser()

  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* ── Left panel — zinc-950 (polarity flip) ───────────────────────── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 px-10 py-10 text-zinc-50 lg:flex lg:w-[52%]">
        {/* Floating subject chips — decorative background layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-wrap content-start gap-2 p-10 pt-32 opacity-[0.06]"
        >
          {Array.from({ length: 6 })
            .flatMap(() => SUBJECT_CHIPS)
            .map((name, i) => (
              <span
                key={i}
                className="rounded-md border border-white px-2.5 py-1 text-xs font-medium text-white"
              >
                {name}
              </span>
            ))}
        </div>

        {/* Main copy */}
        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-zinc-50 lg:text-4xl">
              Your semester.
              <br />
              <span className="text-primary">Fully covered.</span>
            </h1>
            <p className="text-sm leading-relaxed text-zinc-300">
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
                <span className="text-sm text-zinc-200">{text}</span>
              </li>
            ))}
          </ul>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-px overflow-hidden rounded-lg border border-white/10">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center gap-0.5 bg-white/5 px-3 py-3"
              >
                <span className="text-lg font-bold text-zinc-50">{s.value}</span>
                <span className="text-[10px] text-zinc-400">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <p className="relative z-10 text-xs text-zinc-400">
          Free for all KIIT students. No subscription required.
        </p>
      </div>

      {/* ── Right panel — white form ─────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-sm">
          {user ? (
            <>
              <div className="mb-8">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  You are already signed in
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Continue with this account or sign out to switch.
                </p>
              </div>

              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/10 text-sm font-semibold text-primary">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name}
                        className="size-full rounded-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">Different user? Sign out</p>

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/signin" })}
                className="mt-2 flex w-full items-center justify-center rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors duration-75 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              {/* Heading */}
              <div className="mb-8">
                <h2 className="text-xl font-bold tracking-tight text-foreground">Sign in</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your KIIT Mail ID is required to use Swap Finder.
                </p>
              </div>

              <SignInButton callbackUrl={callbackUrl} />

              {/* Domain restriction notice */}
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-border bg-muted/40 px-4 py-3">
                <ShieldCheck className="mt-px size-3.5 shrink-0 text-primary" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Only{" "}
                  <span className="font-mono font-medium text-foreground">@kiit.ac.in</span>{" "}
                  accounts are permitted.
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
                Guest access is read-only. Sign in is required to use Section Swap,
                upvote, contribute, and use the AI chatbot.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="mt-16 text-xs text-muted-foreground">
          Built by KIIT students.{" "}
          <Link href="/" className="text-primary transition-colors duration-75 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  )
}
