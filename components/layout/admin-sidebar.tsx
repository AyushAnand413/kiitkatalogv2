import Link from "next/link"
import { GraduationCap, LayoutDashboard, FileText, BookOpen, Users, Upload, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/papers", label: "Papers", icon: FileText },
  { href: "/admin/subjects", label: "Subjects", icon: BookOpen },
  { href: "/admin/contributions", label: "Contributions", icon: Upload },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  active?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-l-2 border-l-primary bg-accent text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      {label}
    </Link>
  )
}

export function AdminSidebar({ activePath }: { activePath?: string }) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary">
          <GraduationCap className="size-4 text-primary-foreground" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight">
            KIIT<span className="text-primary">Katalog</span>
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">Admin Panel</span>
        </div>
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

      {/* Footer */}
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
