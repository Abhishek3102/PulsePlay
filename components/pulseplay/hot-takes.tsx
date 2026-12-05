'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Flame, Heart } from 'lucide-react'
import type { HotTakeRow } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function HotTakes() {
  const { data, mutate } = useSWR<{ takes: HotTakeRow[] }>('/api/hottakes', fetcher, {
    refreshInterval: 8000,
  })
  const [input, setInput] = useState('')
  const [posting, setPosting] = useState(false)

  const takes = data?.takes ?? []

  async function post(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || posting) return
    setPosting(true)
    setInput('')
    try {
      await fetch('/api/hottakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      await mutate()
    } finally {
      setPosting(false)
    }
  }

  async function like(id: number) {
    await fetch('/api/hottakes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ takeId: id }),
    })
    await mutate()
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
          <Flame className="h-4 w-4 text-chart-3" aria-hidden="true" />
          Hot takes
        </h2>
        <span className="text-xs text-muted-foreground">{takes.length} posted</span>
      </div>

      <form onSubmit={post} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={280}
          placeholder="Drop your hot take on the match…"
          aria-label="Post a hot take"
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={posting || !input.trim()}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          Post
        </button>
      </form>

      <ul className="mt-4 space-y-3">
        {takes.map((t) => (
          <li key={t.id} className="rounded-xl border border-border bg-background p-3">
            <p className="text-sm text-pretty">{t.text}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">{t.name}</span>
              <button
                onClick={() => like(t.id)}
                aria-pressed={t.likedByMe}
                aria-label={`Like take by ${t.name}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  t.likedByMe
                    ? 'bg-destructive/10 text-destructive'
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${t.likedByMe ? 'fill-current' : ''}`} aria-hidden="true" />
                {t.likes}
              </button>
            </div>
          </li>
        ))}
        {takes.length === 0 && (
          <li className="text-sm text-muted-foreground">No takes yet. Be the first to spark the debate.</li>
        )}
      </ul>
    </section>
  )
}

