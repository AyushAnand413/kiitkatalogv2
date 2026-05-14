'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { AdminSidebar } from '@/components/layout/admin-sidebar'

// ── AdminLayout ───────────────────────────────────────────────────────────────
// Desktop: fixed 240px sidebar + fluid content.
// Mobile: hamburger button → full-screen overlay drawer.

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname        = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">

      {/* ── Desktop sidebar — hidden on mobile ─────────────────────────── */}
      <div className="hidden md:flex">
        <AdminSidebar activePath={pathname} />
      </div>

      {/* ── Mobile drawer overlay ───────────────────────────────────────── */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <button
            className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          />
          {/* Drawer */}
          <div className="absolute inset-y-0 left-0 flex">
            <AdminSidebar activePath={pathname} />
          </div>
        </div>
      )}

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Mobile top bar with hamburger */}
        <div className="flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-75 hover:bg-muted hover:text-foreground"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            KIIT<span className="text-primary">Katalog</span>
            <span className="ml-1.5 text-[10px] font-medium text-muted-foreground">Admin</span>
          </span>
        </div>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
