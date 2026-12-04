'use client'

import { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import type { FanMessageRow } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function FanRoom() {
  const { data, mutate } = useSWR<{ messages: FanMessageRow[] }>('/api/fanroom', fetcher, {
    refreshInterval: 5000,
  })
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  const messages = data?.messages ?? []

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return
    setSending(true)
    setInput('')
    try {
      await fetch('/api/fanroom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      await mutate()
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="flex min-h-0 flex-col rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        Fan Room · live discussion
      </h2>
      <div ref={listRef} className="mt-4 max-h-64 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m) => (
          <div key={m.id} className="text-sm">
            <span
              className={`font-semibold ${m.userId === 'demo-fan' ? 'text-primary' : 'text-foreground'}`}
            >
              {m.name}
            </span>
            <span className="text-muted-foreground"> · </span>
            <span className="text-muted-foreground">{m.text}</span>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Be the first to react to this moment. No spoilers from outside the match.
          </p>
        )}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="React to the match…"
          aria-label="Fan room message"
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  )
}
