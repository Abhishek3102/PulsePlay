'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useState } from 'react'

const SUGGESTIONS = [
  'Why is the required run rate changing?',
  'Explain the last wicket in simple terms.',
  'What should the batting side do next?',
]

export function MatchCompanion({ matchId }: { matchId: number | null }) {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: () => ({ matchId }),
    }),
  })
  const [input, setInput] = useState('')

  const busy = status === 'submitted' || status === 'streaming'

  return (
    <section className="flex min-h-0 flex-col rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          AI Match Companion
        </h2>
        <span className="text-[11px] text-muted-foreground">match-aware · demo data</span>
      </div>

      <div className="mt-4 max-h-72 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Ask anything about the live match situation.
            </p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => matchId && sendMessage({ text: s })}
                className="block w-full rounded-xl border border-border bg-background px-3 py-2 text-left text-sm text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${
              m.role === 'user' ? 'bg-primary/10 text-foreground' : 'bg-muted text-foreground'
            }`}
          >
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {m.role === 'user' ? 'You' : 'Companion'}
            </span>
            {m.parts.map((part, i) =>
              part.type === 'text' ? <span key={i}>{part.text}</span> : null,
            )}
          </div>
        ))}
        {busy && <p className="text-sm text-muted-foreground">Analyzing the match…</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          const text = input.trim()
          if (!text || busy || !matchId) return
          sendMessage({ text })
          setInput('')
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the companion…"
          aria-label="Ask the AI match companion"
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </section>
  )
}
