'use client'

import { use, useState, useRef, useEffect, useCallback } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { ChatMessage, TypingIndicator } from '@/components/chat/chat-message'
import { cn } from '@/lib/utils'
import { useChat } from '@/lib/hooks/use-chat'


// ── ChatPage ──────────────────────────────────────────────────────────────────
// Subject-scoped RAG chatbot UI.
// All message state and streaming logic lives in useChat() — this page is
// purely presentational. To wire the real backend, only the hook changes.

// ── StreamingMessage — renders the in-progress AI reply ──────────────────────

function StreamingMessage({ content }: { content: string }) {
  return (
    <ChatMessage
      message={{
        id:        'streaming',
        role:      'assistant',
        content:   content || ' ',
        timestamp: new Date(),
      }}
    />
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const [subjectName, setSubjectName] = useState('this subject')
  const [subjectCode, setSubjectCode] = useState(id)

  useEffect(() => {
    fetch(`/api/subjects/${id}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setSubjectName(json.data.display_name)
          setSubjectCode(json.data.admin_name)
        }
      })
      .catch(() => {}) // fallback to defaults
  }, [id])

  const suggestions = [
    { id: 'sq1', text: 'Which topics appear most in MID exams?' },
    { id: 'sq2', text: 'Give me a summary of the most important concepts.' },
    { id: 'sq3', text: 'What are the highest-scoring question patterns?' },
    { id: 'sq4', text: 'Show me frequently repeated questions.' },
  ]

  const { messages, isLoading, isStreaming, streamContent, send } = useChat({ subjectId: id })

  const [input, setInput] = useState('')
  const textareaRef        = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef     = useRef<HTMLDivElement>(null)

  const isBusy = isLoading || isStreaming

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading, isStreaming])

  // Auto-resize textarea
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 96) + 'px'
  }, [])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || isBusy) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    await send(text)
  }, [input, isBusy, send])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const isEmpty = messages.length === 0 && !isLoading && !isStreaming

  return (
    <div className="flex flex-1 flex-col overflow-hidden min-h-0" style={{ maxHeight: '100dvh' }}>

      {/* ── Messages area ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">

          {/* Empty state */}
          {isEmpty && (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary">
                <Sparkles className="size-6 text-primary-foreground" />
              </div>
              <h2 className="mb-1 text-base font-semibold text-foreground">
                Ask anything about {subjectName}
              </h2>
              <p className="mb-8 max-w-sm text-sm text-muted-foreground">
                I&apos;ve analysed all PYQs for this subject. Ask about topics,
                get solutions explained, or find what&apos;s most likely to appear
                in your exam.
              </p>
              <div className="flex w-full max-w-lg flex-col gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setInput(s.text)}
                    className={cn(
                      'rounded-lg border border-border bg-card px-4 py-3 text-left text-sm text-foreground',
                      'transition-colors duration-75 hover:border-[#c3dfc9] hover:bg-accent',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    )}
                  >
                    {s.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation */}
          {!isEmpty && (
            <div className="space-y-6">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isLoading    && <TypingIndicator />}
              {isStreaming  && <StreamingMessage content={streamContent} />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* ── Input bar ─────────────────────────────────────────────────── */}
      <div className="border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-3 sm:px-8">
          <div className="mb-2 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="text-[10px] font-medium text-muted-foreground">
              Scoped to {subjectCode} · {subjectName}
            </span>
          </div>

          <div className="flex items-end gap-2 rounded-lg border border-border bg-background shadow-sm transition-all duration-75 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => { setInput(e.target.value); resizeTextarea() }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about a topic, concept, or exam pattern..."
              disabled={isBusy}
              className="flex-1 resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
              style={{ maxHeight: '96px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isBusy}
              aria-label="Send message"
              className={cn(
                'mb-2 mr-2 flex size-8 shrink-0 items-center justify-center rounded-md',
                'transition-colors duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                input.trim() && !isBusy
                  ? 'bg-primary text-primary-foreground hover:bg-[oklch(0.422_0.11_143)]'
                  : 'cursor-not-allowed bg-muted text-muted-foreground'
              )}
            >
              <Send className="size-3.5" />
            </button>
          </div>

          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            Answers are AI-generated from PYQ data. Verify before your exam.
          </p>
        </div>
      </div>
    </div>
  )
}
