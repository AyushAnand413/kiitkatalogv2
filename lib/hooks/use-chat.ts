'use client'

// ── useChat ───────────────────────────────────────────────────────────────────
// Manages chat state and message sending for the subject AI chatbot.
//
// MIGRATION PATH — when POST /api/chat is ready:
//   1. Delete the mock import lines marked [MOCK]
//   2. Replace the _sendMock() body with _sendStream() below
//   3. Nothing in the page component changes
//
// The hook's public API is intentionally stable:
//   { messages, isLoading, send, reset }

import { useState, useCallback, useRef } from 'react'
import { getMockResponse } from '@/lib/mock/chat'         // [MOCK] delete when backend ready
import type { IChatMessage } from '@/lib/types/chat'

interface UseChatOptions {
  subjectId: string
}

interface UseChatReturn {
  messages:  IChatMessage[]
  isLoading: boolean          // true during typing indicator + streaming
  isStreaming: boolean        // true during word-reveal phase only
  streamContent: string       // partial content being streamed
  send:      (text: string) => Promise<void>
  reset:     () => void
}

// ── Streaming word-reveal (mock only) ─────────────────────────────────────────
// Simulates Gemini token output. DELETE this when replacing with ReadableStream.

function simulateStream(
  content: string,
  onChunk: (partial: string) => void,
  onDone:  () => void,
): void {
  const words = content.split(' ')
  let index   = 0

  const id = setInterval(() => {
    index += 3
    onChunk(words.slice(0, index).join(' '))
    if (index >= words.length) {
      clearInterval(id)
      onDone()
    }
  }, 35)
}

// ── Real streaming implementation (swap in when backend is ready) ─────────────
// async function _sendStream(
//   text: string,
//   subjectId: string,
//   onChunk: (partial: string) => void,
//   onDone:  (fullContent: string, sources: unknown[]) => void,
// ) {
//   const res = await fetch('/api/chat', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ messages: [{ role: 'user', content: text }], subjectId }),
//   })
//   const reader = res.body!.getReader()
//   const decoder = new TextDecoder()
//   let full = ''
//   while (true) {
//     const { done, value } = await reader.read()
//     if (done) break
//     const chunk = decoder.decode(value)
//     full += chunk
//     onChunk(full)
//   }
//   onDone(full, [])
// }

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useChat({ subjectId }: UseChatOptions): UseChatReturn {
  const [messages,     setMessages]     = useState<IChatMessage[]>([])
  const [isLoading,    setIsLoading]    = useState(false)
  const [isStreaming,  setIsStreaming]  = useState(false)
  const [streamContent, setStreamContent] = useState('')
  const abortRef = useRef(false)

  const send = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return
    abortRef.current = false

    // Add user message immediately
    const userMsg: IChatMessage = {
      id:        `u-${Date.now()}`,
      role:      'user',
      content:   text.trim(),
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    // Phase 1 — typing indicator (900ms)
    await new Promise((r) => setTimeout(r, 900))
    if (abortRef.current) return
    setIsLoading(false)

    // Phase 2 — streaming [MOCK] replace body with _sendStream() call
    const { content, sources } = getMockResponse(text, subjectId)
    setIsStreaming(true)
    setStreamContent('')

    await new Promise<void>((resolve) => {
      simulateStream(
        content,
        (partial) => { if (!abortRef.current) setStreamContent(partial) },
        () => resolve(),
      )
    })

    if (abortRef.current) return
    setIsStreaming(false)
    setStreamContent('')

    // Phase 3 — commit final message
    const aiMsg: IChatMessage = {
      id:        `a-${Date.now()}`,
      role:      'assistant',
      content,
      timestamp: new Date(),
      sources,
    }
    setMessages((prev) => [...prev, aiMsg])
  }, [isLoading, subjectId])

  const reset = useCallback(() => {
    abortRef.current = true
    setMessages([])
    setIsLoading(false)
    setIsStreaming(false)
    setStreamContent('')
  }, [])

  return { messages, isLoading, isStreaming, streamContent, send, reset }
}
