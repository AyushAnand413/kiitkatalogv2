import { Navbar } from "@/components/layout/navbar"
import { auth } from "@/auth"

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  const user = session?.user?.email
    ? {
        name: session.user.name ?? session.user.email,
        email: session.user.email,
        image: session.user.image,
      }
    : null

  return (
    <>
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
    </>
  )
}
