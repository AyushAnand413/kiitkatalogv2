import Link from "next/link"
import { GraduationCap, LayoutDashboard, FileText, BookOpen, Users, Upload, Settings, ArrowLeftRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface INavItem {
    href: string
    label: string
    icon: React.ComponentType<{ className?: string }>
    built: boolean
}

const NAV: INavItem[] = [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, built: true },
    { href: "/admin/papers", label: "Papers", icon: FileText, built: false },
    { href: "/admin/subjects", label: "Subjects", icon: BookOpen, built: true },
    { href: "/admin/papers", label: "Papers", icon: FileText, built: true },
    { href: "/admin/notes", label: "Notes", icon: BookOpen, built: true },
    { href: "/admin/users", label: "Users", icon: Users, built: true },
    { href: "/admin/swap", label: "Section Swap", icon: ArrowLeftRight, built: true },
]

// ── SidebarLink ───────────────────────────────────────────────────────────────
// Renders a clickable link for built pages and a disabled span for upcoming ones.

function SidebarLink({
    href,
    label,
    icon: Icon,
    active,
    built,
}: INavItem & { active?: boolean }) {
    if (!built) {
        return (
            <div className="flex cursor-not-allowed items-center justify-between rounded-md px-3 py-2">
                <div className="flex items-center gap-2.5">
                    <Icon className="size-4 shrink-0 text-muted-foreground/40" />
                    <span className="text-sm font-medium text-muted-foreground/40">{label}</span>
                </div>
                <span className="rounded bg-muted px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-muted-foreground/50">
                    Soon
                </span>
            </div>
        )
    }

    return (
        <Link
            href={href}
            className={cn(
                "group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium",
                "transition-colors duration-75",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                    ? "border-l-2 border-l-primary bg-accent text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
        >
            <Icon className={cn(
                "size-4 shrink-0",
                active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
            )} />
            {label}
        </Link>
    )
}

export function AdminSidebar({ activePath }: { activePath?: string }) {
    return (
        <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-sidebar">

            {/* Logo */}
            <div className="flex h-14 items-center gap-2 border-b border-border px-4">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-md bg-primary">
                        <GraduationCap className="size-4 text-primary-foreground" />
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="text-sm font-semibold tracking-tight">
                            KIIT<span className="text-primary">Katalog</span>
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">Admin Panel</span>
                    </div>
                </Link>
            </div>

            {/* Nav */}
            <nav className="flex-1 space-y-0.5 p-3">
                {NAV.map((item) => (
                    <SidebarLink
                        key={item.href}
                        {...item}
                        active={activePath === item.href}
                    />
                ))}
            </nav>

            {/* User footer */}
            <div className="border-t border-border p-3">
                <div className="flex items-center gap-2.5 rounded-md px-3 py-2">
                    <div className="flex size-6 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/10 text-[10px] font-semibold text-primary">
                        A
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="text-xs font-medium text-foreground">Admin</span>
                        <span className="text-[10px] text-muted-foreground">admin@kiit.ac.in</span>
                    </div>
                </div>
            </div>
        </aside>
    )
}