import Link from 'next/link'
import { FileText, TrendingUp, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { ISubjectCard } from '@/lib/types/subjects'

// ── SubjectCard ───────────────────────────────────────────────────────────────
// Grid card for a single subject in the semester browser.
// Links to /subject/:id. Shows code, name, exam type badges, paper count.

interface SubjectCardProps {
  subject: ISubjectCard
}

export function SubjectCard({ subject }: SubjectCardProps) {
  return (
    <Link
      href={`/subject/${subject.id}/papers`} 
      prefetch={false}
      className={cn(
        'group relative flex flex-col gap-3 rounded-lg border border-border bg-card p-4',
        'transition-colors duration-75',
        'hover:border-[#c3dfc9] hover:bg-accent',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
      )}
    >
      {/* Trending badge */}
      {subject.trending && (
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded border border-[#c3dfc9] bg-accent px-1.5 py-px text-[10px] font-medium text-accent-foreground">
          <TrendingUp className="size-2.5" />
          Hot
        </span>
      )}

      <p className="font-mono text-[11px] font-medium text-muted-foreground">
        {subject.code}
      </p>

      <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
        {subject.name}
      </h3>

      <div className="flex flex-wrap gap-1">
        {subject.examTypes.map((type) => (
          <ExamBadge key={type} type={type} />
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <FileText className="size-3.5" />
          <span className="text-xs font-medium">{subject.papers} papers</span>
          <span className="text-xs text-muted-foreground/60">· {subject.years}</span>
        </div>
        <ChevronRight className="size-3.5 text-muted-foreground/50 transition-transform duration-75 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  )
}
