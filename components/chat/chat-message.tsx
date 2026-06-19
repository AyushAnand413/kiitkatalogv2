import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExamBadge } from '@/components/shared/exam-badge'
import type { IChatMessage } from '@/lib/types/chat'

// ── ChatMessage ───────────────────────────────────────────────────────────────
// Renders a single message bubble in the chat conversation.
// User: right-aligned green. Assistant: left-aligned zinc with avatar + sources.
// Uses react-markdown for robust rendering of real Gemini streaming output.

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
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground/50"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: '800ms' }}
          />
        ))}
      </div>
    </div>
  )
}

// ── Markdown overrides — match the chat bubble's muted background ─────────────

const MD: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  p:        ({ children }) => <p className="mb-2 text-sm leading-relaxed last:mb-0">{children}</p>,
  h2:       ({ children }) => <p className="mb-1 mt-3 text-sm font-bold text-foreground">{children}</p>,
  h3:       ({ children }) => <p className="mb-1 mt-2 text-sm font-semibold text-foreground">{children}</p>,
  ul:       ({ children }) => <ul className="mb-2 space-y-1 pl-4">{children}</ul>,
  ol:       ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4">{children}</ol>,
  li:       ({ children }) => <li className="text-sm">{children}</li>,
  strong:   ({ children }) => <strong className="font-semibold">{children}</strong>,
  hr:       () => <hr className="my-2 border-border" />,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  code: ({ className, children, ref, ...props }) => {
    const isBlock = !!className?.includes('language-')
    return isBlock ? (
      <code className="block overflow-x-auto rounded bg-background/60 px-3 py-2 font-mono text-xs" {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-xs" {...props}>
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="mb-2 mt-1 overflow-x-auto rounded bg-background/60 p-2">{children}</pre>
  ),
  table: ({ children }) => (
    <div className="mb-2 overflow-x-auto rounded border border-border/50">
      <table className="w-full text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-background/40 font-semibold">{children}</thead>,
  tbody: ({ children }) => <tbody className="divide-y divide-border/50">{children}</tbody>,
  tr:    ({ children }) => <tr>{children}</tr>,
  th:    ({ children }) => <th className="px-2 py-1.5 text-left font-mono text-[10px] uppercase">{children}</th>,
  td:    ({ children }) => <td className="px-2 py-1.5">{children}</td>,
}

// ── ChatMessage ───────────────────────────────────────────────────────────────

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
          'rounded-lg border border-border bg-muted px-4 py-3 text-foreground'
        )}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Cited sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Referenced from
            </p>
            {message.sources.map((src) => (
              <div key={src.questionId} className="rounded-md border border-border bg-card px-3 py-2">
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
