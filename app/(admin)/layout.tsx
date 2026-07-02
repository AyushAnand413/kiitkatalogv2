// import { redirect }         from 'next/navigation'
// import { getServerSession } from 'next-auth'
// import { authOptions }      from '@/lib/auth-options'
import { AdminLayoutShell } from './_components/admin-layout-shell'

// ── AdminLayout ───────────────────────────────────────────────────────────────
// Server Component — will enforce role check once NextAuth is configured.
//
// TODO: Activate when NextAuth is wired:
//   1. Install next-auth: npm install next-auth
//   2. Create lib/auth-options.ts with authOptions (see INTEGRATION.md §1.1)
//   3. Uncomment all three import lines above
//   4. Uncomment the session check block below

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // const session = await getServerSession(authOptions)
  // if (!session?.user || session.user.role !== 'admin') {
  //   redirect('/signin?callbackUrl=/admin/dashboard')
  // }

  return (
    <div className="flex min-h-screen bg-black">
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </div>
  )
}
