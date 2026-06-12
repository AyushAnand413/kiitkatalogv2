'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RotateCcw } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// ── RootError ─────────────────────────────────────────────────────────────────
// Last-resort error boundary for anything not caught by a nested error.tsx.

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[RootError]', error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5">
        <AlertCircle className="size-6 text-destructive" />
      </div>
      <h1 className="mb-2 text-lg font-bold tracking-tight text-foreground">
        Something went wrong
      </h1>
      <p className="mb-8 max-w-sm text-sm text-muted-foreground">
        {error.message || 'An unexpected error occurred. Try refreshing or go back to the homepage.'}
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <RotateCcw className="mr-1.5 size-3.5" />
          Try again
        </button>
        <Link href="/" className={cn(buttonVariants({ size: 'sm' }))}>
          Back to home
        </Link>
      </div>
      {error.digest && (
        <p className="mt-8 font-mono text-[10px] text-muted-foreground">
          Error ID: {error.digest}
        </p>
      )}
    </div>
  )
}
