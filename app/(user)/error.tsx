'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

// ── UserError ─────────────────────────────────────────────────────────────────
// Catches any unhandled error in the (user) route group.
// Next.js automatically wraps this in a React error boundary.

export default function UserError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[UserError]', error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5">
        <AlertCircle className="size-5 text-destructive" />
      </div>
      <h2 className="mb-2 text-base font-semibold text-foreground">
        Something went wrong
      </h2>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        {error.message || 'An unexpected error occurred. Try refreshing the page.'}
      </p>
      <div className="flex items-center gap-3">
        <Button onClick={reset} variant="outline" size="sm">
          <RotateCcw className="mr-1.5 size-3.5" />
          Try again
        </Button>
        <Link href="/dashboard">
          <Button size="sm">Back to dashboard</Button>
        </Link>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-[10px] text-muted-foreground">
          Error ID: {error.digest}
        </p>
      )}
    </div>
  )
}
