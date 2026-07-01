import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

// ── Skeleton ──────────────────────────────────────────────────────────────────
// Base pulsing block. Compose into page-specific skeleton layouts.

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-muted', className)}
      aria-hidden="true"
      {...props}
    />
  )
}
