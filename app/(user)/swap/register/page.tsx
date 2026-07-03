import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { SwapRegisterForm } from "./register-form"

// ── Server Component: fetches session, passes email to client form 1 ──────────

export default async function SwapRegisterPage() {
  const session = await auth()

  // Auth check — should never hit this since layout.tsx already protects,
  // but belt and suspenders.
  if (!session?.user?.email) {
    redirect("/signin?callbackUrl=/swap/register")
  }

  return <SwapRegisterForm serverEmail={session.user.email} />
}