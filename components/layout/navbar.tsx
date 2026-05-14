import Link from 'next/link'
import { Search, GraduationCap, Bell, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button'
import { ThemeToggle } from '@/components/shared/theme-toggle'
import { cn } from '@/lib/utils'

// ── Navbar ────────────────────────────────────────────────────────────────────
// Sticky top nav for all user-facing pages.
//
// Auth wiring — TODO for backend team:
//   1. In app/(user)/layout.tsx, fetch the session with getServerSession(authOptions)
//   2. Pass user={{ name, email, image }} down to <Navbar />
//   3. The guest / authenticated branches below will activate automatically.

// ── Types ─────────────────────────────────────────────────────────────────────

interface INavUser {
  name:   string
  email:  string
  image?: string | null
}

interface NavbarProps {
  activePath?: string
  user?:       INavUser | null   // null = guest, INavUser = authenticated
}

// ── Sub-components ────────────────────────────────────────────────────────────

function NavLink({
  href,
  label,
  active,
}: {
  href:   string
  label:  string
  active?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        'rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-75',
        active
          ? 'bg-accent text-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      {label}
    </Link>
  )
}

// ── Avatar — shows initials or image when authenticated ───────────────────────

function UserAvatar({ user }: { user: INavUser }) {
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="flex items-center gap-2">
      {/* Notifications */}
      <Button variant="ghost" size="icon" className="relative hidden sm:flex">
        <Bell className="size-4" />
        <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
        <span className="sr-only">Notifications</span>
      </Button>

      {/* Avatar button — TODO: wrap in a dropdown menu (sign out, profile) */}
      <button
        className={cn(
          'flex size-8 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/10',
          'text-xs font-semibold text-primary transition-colors duration-75',
          'hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
        )}
        title={`${user.name} (${user.email})`}
        aria-label="Account menu"
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt={user.name} className="size-full rounded-full object-cover" />
        ) : (
          initials
        )}
      </button>

      {/* Sign-out — visible on desktop next to avatar */}
      {/* TODO: call signOut() from next-auth/react when NextAuth is wired */}
      <Button variant="ghost" size="icon" className="hidden sm:flex" title="Sign out" aria-label="Sign out">
        <LogOut className="size-4" />
      </Button>
    </div>
  )
}

// ── Guest actions ─────────────────────────────────────────────────────────────

function GuestActions() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" className="sm:hidden">
        <Search className="size-4" />
        <span className="sr-only">Search</span>
      </Button>
      <Link
        href="/signin"
        className={cn(buttonVariants({ size: 'sm' }))}
      >
        Sign in
      </Link>
    </div>
  )
}

// ── Navbar ────────────────────────────────────────────────────────────────────

export function Navbar({ activePath, user }: NavbarProps) {
  const isAuthenticated = !!user

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-8">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <div className="flex size-7 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="size-4 text-primary-foreground" />
          </div>
          <span className="hidden font-semibold tracking-tight sm:inline">
            KIIT<span className="text-primary">Katalog</span>
          </span>
        </Link>

        <div className="hidden h-5 w-px bg-border sm:block" />

        {/* Primary nav */}
        <nav className="hidden items-center gap-0.5 md:flex">
          <NavLink href="/dashboard" label="Browse PYQs" active={activePath === '/dashboard'} />
          {/* Sign in only shown when guest */}
          {!isAuthenticated && (
            <NavLink href="/signin" label="Sign in" active={activePath === '/signin'} />
          )}
        </nav>

        <div className="flex-1" />

        {/* Search — desktop (always visible) */}
        <button className="hidden h-8 items-center gap-2 rounded-md border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex">
          <Search className="size-3.5" />
          <span>Search subjects...</span>
          <kbd className="ml-1 rounded border border-border bg-background px-1.5 py-px font-mono text-xs">
            ⌘K
          </kbd>
        </button>

        {/* Theme toggle — always visible */}
        <ThemeToggle />

        {/* Right-side actions — split by auth state */}
        {isAuthenticated && user ? (
          <UserAvatar user={user} />
        ) : (
          <GuestActions />
        )}
      </div>
    </header>
  )
}
