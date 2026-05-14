import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { IChatMessage } from '@/lib/mock/chat'

// ── ChatMessage ───────────────────────────────────────────────────────────────
// Renders a single message bubble in the chat conversation.
// User: right-aligned green. Assistant: left-aligned zinc with avatar.
// Includes cited source cards below assistant messages.

// ── Typing indicator ──────────────────────────────────────────────────────────

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary">
        <Sparkles className="size-3.5 text-primary-foreground" />
      </div>
      <div className="flex items-center gap-1 rounded-lg border border-border bg-muted px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full bg-muted-foreground/50 animate-bounce"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: '800ms' }}
          />
        ))}
      </div>
    </div>
  )
}

// ── Inline markdown-lite renderer ─────────────────────────────────────────────
// Handles the subset of markdown used in mock (and eventually real) responses.

function renderContent(content: string) {
  const lines = content.split('\n')
  return lines.map((line, i) => {
    if (line.startsWith('### '))
      return <p key={i} className="mt-3 mb-1 text-sm font-semibold text-foreground">{line.slice(4)}</p>
    if (line.startsWith('## '))
      return <p key={i} className="mt-4 mb-1 text-base font-bold text-foreground">{line.slice(3)}</p>
    if (line.startsWith('**') && line.endsWith('**') && !line.slice(2, -2).includes('**'))
      return <p key={i} className="text-sm font-semibold text-foreground">{line.slice(2, -2)}</p>
    if (line.startsWith('- ') || line.startsWith('* '))
      return (
        <div key={i} className="flex gap-2 text-sm">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
          <span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') }} />
        </div>
      )
    if (line.startsWith('|'))
      return <p key={i} className="font-mono text-xs text-muted-foreground bg-background/60 px-2 py-0.5 rounded">{line}</p>
    if (line.startsWith('```') || line === '')
      return <div key={i} className="h-1" />
    // Inline bold within regular lines
    return (
      <p key={i} className="text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code class="rounded bg-background/60 px-1 font-mono text-xs">$1</code>') }}
      />
    )
  })
}

// ── Message component ─────────────────────────────────────────────────────────

interface ChatMessageProps {
  message: IChatMessage
}

export function ChatMessage({ message }: ChatMessageProps) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-lg bg-primary px-4 py-2.5 text-sm text-primary-foreground">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      {/* AI avatar */}
      <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary">
        <Sparkles className="size-3.5 text-primary-foreground" />
      </div>

      <div className="flex-1 space-y-3">
        {/* Response bubble */}
        <div className={cn(
          'rounded-lg border border-border bg-muted px-4 py-3',
          'text-sm text-foreground space-y-1.5'
        )}>
          {renderContent(message.content)}
        </div>

        {/* Cited sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Referenced from
            </p>
            {message.sources.map((src) => (
              <div
                key={src.questionId}
                className="rounded-md border border-border bg-card px-3 py-2"
              >
                <div className="mb-1 flex items-center gap-1.5">
                  <ExamBadge type={src.examType} />
                  <span className="rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                    {src.year}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{src.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
