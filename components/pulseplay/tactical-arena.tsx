'use client'

import { useState } from 'react'
import type { PredictionRow } from '@/lib/types'

export function TacticalArena({
  openPredictions,
  resolvedPredictions,
  voteCounts,
  onChanged,
}: {
  openPredictions: PredictionRow[]
  resolvedPredictions: PredictionRow[]
  voteCounts: Record<number, Record<string, number>>
  onChanged: () => void
}) {
  const [locking, setLocking] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const opportunity = openPredictions.find((p) => p.userId === 'system')
  const myOpen = openPredictions.find((p) => p.userId === 'demo-fan')
  const myResolved = resolvedPredictions.filter((p) => p.userId === 'demo-fan').slice(-4).reverse()

  async function lock(choice: string) {
    if (!opportunity) return
    setLocking(opportunity.id)
    setError(null)
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ predictionId: opportunity.id, choice }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? 'Could not lock prediction')
      }
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setLocking(null)
    }
  }

  const counts = opportunity ? (voteCounts[opportunity.id] ?? {}) : {}
  const totalVotes = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Tactical Arena
        </h2>
        {opportunity && !myOpen && (
          <span className="rounded-full bg-chart-3/15 px-2.5 py-1 text-[11px] font-bold text-chart-3">
            CLOSES IN 00:22
          </span>
        )}
      </div>

      {opportunity && !myOpen && (
        <div className="mt-4">
          <p className="text-pretty text-base font-semibold">{opportunity.question}</p>
          <div className="mt-3 space-y-2">
            {(opportunity.options as string[]).map((opt) => {
              const votes = counts[opt] ?? 0
              const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0
              return (
                <button
                  key={opt}
                  onClick={() => lock(opt)}
                  disabled={locking !== null}
                  className="relative w-full overflow-hidden rounded-xl border border-border bg-background px-4 py-2.5 text-left text-sm font-semibold transition hover:border-primary/50 disabled:opacity-50"
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-accent transition-all"
                    style={{ width: `${pct}%` }}
                    aria-hidden="true"
                  />
                  <span className="relative flex items-center justify-between">
                    <span>{opt}</span>
                    <span className="text-xs text-muted-foreground">{pct}%</span>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Fan votes are shown above. Points are awarded after the over.
            </p>
            <span className="text-xs font-semibold text-muted-foreground">
              {totalVotes} vote{totalVotes === 1 ? '' : 's'}
            </span>
          </div>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </div>
      )}

      {myOpen && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-accent p-3">
          <p className="text-sm font-medium">{myOpen.question}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your call: <span className="font-semibold text-primary">{myOpen.chosen}</span> — locked.
            Resolves at the end of the over.
          </p>
        </div>
      )}

      {!opportunity && !myOpen && (
        <p className="mt-4 text-sm text-muted-foreground">
          {resolvedPredictions.length > 0
            ? 'Next tactical opportunity appears at the start of the next over.'
            : 'Waiting for the next over to open a tactical call…'}
        </p>
      )}

      {myResolved.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Your recent calls
          </h3>
          <ul className="mt-3 space-y-2">
            {myResolved.map((p) => {
              const won = p.resolved === p.chosen
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-muted-foreground">{p.question}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      won ? 'bg-chart-2/15 text-chart-2' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {won ? `+${p.points} IQ` : 'missed'}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
