'use client'

import { usePathname } from 'next/navigation'
import { AdminSidebar } from '@/components/layout/admin-sidebar'

// ── AdminLayout ───────────────────────────────────────────────────────────────
// Client component — needs usePathname() to pass the active route to the
// sidebar so the correct nav item is highlighted regardless of which admin
// page is open.

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar activePath={pathname} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
