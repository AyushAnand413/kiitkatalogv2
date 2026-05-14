'use client'

import { use, useState, useRef, useEffect, useCallback } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { ChatMessage, TypingIndicator } from '@/components/chat/chat-message'
import { cn } from '@/lib/utils'
import { MOCK_SUBJECT_META } from '@/lib/mock/subjects'
import { getSuggestedQuestions, getMockResponse } from '@/lib/mock/chat'
import type { IChatMessage } from '@/lib/mock/chat'

// ── ChatPage ──────────────────────────────────────────────────────────────────
// Subject-scoped RAG chatbot UI.
// Simulates streaming responses until POST /api/chat is wired to Gemini Flash
// with MongoDB vector search filtered by subjectId.

// ── Streaming word-reveal hook ────────────────────────────────────────────────
// Adds words progressively to simulate Gemini's streaming token output.

function useStreamingText(target: string, active: boolean): string {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    if (!active || !target) { setDisplayed(''); return }
    const words = target.split(' ')
    let index   = 0
    setDisplayed('')

    const interval = setInterval(() => {
      index += 3  // add 3 words at a time for a snappy feel
      setDisplayed(words.slice(0, index).join(' '))
      if (index >= words.length) clearInterval(interval)
    }, 35)

    return () => clearInterval(interval)
  }, [target, active])

  return displayed
}

// ── StreamingMessage — animates the most recent AI reply ─────────────────────

function StreamingMessage({ content }: { content: string }) {
  const displayed = useStreamingText(content, true)
  return (
    <ChatMessage
      message={{
        id: 'streaming',
        role: 'assistant',
        content: displayed || ' ',
        timestamp: new Date(),
      }}
    />
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const meta        = MOCK_SUBJECT_META[id]
  const subjectName = meta?.name ?? 'this subject'
  const suggestions = getSuggestedQuestions(id)

  // ── State ───────────────────────────────────────────────────────────────────
  const [messages,     setMessages]     = useState<IChatMessage[]>([])
  const [input,        setInput]        = useState('')
  const [isTyping,     setIsTyping]     = useState(false)   // dot indicator
  const [streamTarget, setStreamTarget] = useState('')      // full text being streamed
  const [isStreaming,  setIsStreaming]  = useState(false)   // word-reveal phase

  const textareaRef   = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping, isStreaming])

  // Auto-resize textarea
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 96) + 'px'
  }, [])

  // ── Send message ─────────────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || isTyping || isStreaming) return

    // Add user message
    const userMsg: IChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    // Phase 1 — typing indicator
    setIsTyping(true)
    await new Promise((r) => setTimeout(r, 900))
    setIsTyping(false)

    // Phase 2 — word-by-word streaming
    const { content, sources } = getMockResponse(text, id)
    setStreamTarget(content)
    setIsStreaming(true)

    // Wait for streaming to finish (words.length / 3 intervals × 35ms + buffer)
    const wordCount = content.split(' ').length
    const streamDuration = Math.ceil(wordCount / 3) * 35 + 200
    await new Promise((r) => setTimeout(r, streamDuration))

    // Phase 3 — commit final message
    setIsStreaming(false)
    setStreamTarget('')
    const aiMsg: IChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content,
      timestamp: new Date(),
      sources,
    }
    setMessages((prev) => [...prev, aiMsg])
  }, [input, isTyping, isStreaming, id])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const handleSuggestion = useCallback((text: string) => {
    setInput(text)
    textareaRef.current?.focus()
  }, [])

  const isEmpty = messages.length === 0 && !isTyping && !isStreaming

  return (
    <div className="flex flex-1 flex-col overflow-hidden">

      {/* ── Messages area ─────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">

          {/* ── Empty state ─────────────────────────────────────────────────── */}
          {isEmpty && (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary">
                <Sparkles className="size-6 text-primary-foreground" />
              </div>
              <h2 className="mb-1 text-base font-semibold text-foreground">
                Ask anything about {subjectName}
              </h2>
              <p className="mb-8 max-w-sm text-sm text-muted-foreground">
                I&apos;ve analysed all PYQs for this subject. Ask about topics, get solutions explained, or find what&apos;s most likely to appear in your exam.
              </p>

              {/* Suggested questions */}
              <div className="flex w-full max-w-lg flex-col gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSuggestion(s.text)}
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

          {/* ── Conversation ─────────────────────────────────────────────────── */}
          {!isEmpty && (
            <div className="space-y-6">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isTyping    && <TypingIndicator />}
              {isStreaming && <StreamingMessage content={streamTarget} />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* ── Input bar — sticky at bottom ─────────────────────────────────── */}
      <div className="border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-3 sm:px-8">

          {/* Context label */}
          <div className="mb-2 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="text-[10px] font-medium text-muted-foreground">
              Scoped to {meta?.code ?? id} · {subjectName}
            </span>
          </div>

          <div className="flex items-end gap-2 rounded-lg border border-border bg-background shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-75">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => { setInput(e.target.value); resizeTextarea() }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about a topic, concept, or exam pattern..."
              disabled={isTyping || isStreaming}
              className={cn(
                'flex-1 resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground',
                'outline-none disabled:opacity-50'
              )}
              style={{ maxHeight: '96px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping || isStreaming}
              aria-label="Send message"
              className={cn(
                'mb-2 mr-2 flex size-8 shrink-0 items-center justify-center rounded-md',
                'transition-colors duration-75',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                input.trim() && !isTyping && !isStreaming
                  ? 'bg-primary text-primary-foreground hover:bg-[oklch(0.422_0.11_143)]'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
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
