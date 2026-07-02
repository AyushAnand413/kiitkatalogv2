"use client"

import { LogOut } from "lucide-react"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

export function SignOutButton() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="hidden sm:flex"
      title="Sign out"
      aria-label="Sign out"
      onClick={() => signOut({ callbackUrl: "/signin" })}
    >
      <LogOut className="size-4" />
    </Button>
  )
}
