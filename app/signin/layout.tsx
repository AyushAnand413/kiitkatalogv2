import { auth } from "@/auth"
import { Navbar } from "@/components/layout/navbar"
import { SignInAuthProvider, type ISignInAuthUser } from "./auth-context"

interface SignInLayoutProps {
  children: React.ReactNode
}

export default async function SignInLayout({ children }: SignInLayoutProps) {
  const session = await auth()

  const user: ISignInAuthUser | null = session?.user?.email
    ? {
        name: session.user.name ?? "KIIT User",
        email: session.user.email,
        image: session.user.image ?? null,
      }
    : null

  return (
    <SignInAuthProvider user={user}>
      <div className="min-h-screen bg-background">
        <Navbar activePath="/signin" user={user} />
        <main>{children}</main>
      </div>
    </SignInAuthProvider>
  )
}
