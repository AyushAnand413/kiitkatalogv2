import Link from "next/link"
import { BookOpen, Search, GraduationCap, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/dashboard", label: "Browse PYQs" },
  { href: "/notes", label: "Notes" },
  { href: "/practice", label: "Practice" },
]

function NavLink({
  href,
  label,
  active,
}: {
  href: string
  label: string
  active?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-75",
        active
          ? "text-foreground bg-accent"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      {label}
    </Link>
  )
}

export function Navbar({ activePath }: { activePath?: string }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-8">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
        >
          <div className="flex size-7 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="size-4 text-primary-foreground" />
          </div>
          <span className="hidden font-semibold tracking-tight sm:inline">
            KIIT<span className="text-primary">Katalog</span>
          </span>
        </Link>

        {/* Separator */}
        <div className="hidden h-5 w-px bg-border sm:block" />

        {/* Primary nav */}
        <nav className="hidden items-center gap-0.5 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              label={link.label}
              active={activePath === link.href}
            />
          ))}
        </nav>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search — desktop */}
          <button className="hidden h-8 items-center gap-2 rounded-md border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex">
            <Search className="size-3.5" />
            <span>Search subjects...</span>
            <kbd className="ml-1 rounded border border-border bg-background px-1.5 py-px font-mono text-xs">
              ⌘K
            </kbd>
          </button>

          {/* Search — mobile icon */}
          <Button variant="ghost" size="icon" className="sm:hidden">
            <Search className="size-4" />
            <span className="sr-only">Search</span>
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="size-4" />
            <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
            <span className="sr-only">Notifications</span>
          </Button>

          {/* Avatar / sign-in */}
          <Link
            href="/signin"
            className="flex size-8 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/10 text-xs font-semibold text-primary transition-colors duration-75 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            S
          </Link>
        </div>
      </div>
    </header>
  )
}
