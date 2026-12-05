'use client'

import { useState } from 'react'
import { Sparkles, X } from 'lucide-react'

type Briefing = {
  turningPoint: string
  pressure: string
  watchNext: string
}

export function CatchUp() {
  const [briefing, setBriefing] = useState<Briefing | null>(null)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  async function load() {
    setLoading(true)
    setFailed(false)
    try {
      const res = await fetch('/api/catchup')
      const json = (await res.json()) as { briefing: Briefing | null }
      if (json.briefing) {
        setBriefing(json.briefing)
      } else {
        setFailed(true)
      }
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={load}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/20 disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {loading ? 'Catching you up…' : 'Catch me up (last 5 overs)'}
      </button>

      {briefing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Story so far briefing"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
                <Sparkles className="h-4 w-4 text-chart-1" aria-hidden="true" />
                Story so far
              </h3>
              <button
                onClick={() => setBriefing(null)}
                aria-label="Close briefing"
                className="rounded-full p-1 text-muted-foreground transition hover:bg-muted"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              <li>
                <span className="font-bold text-chart-1">Turning point</span>
                <p className="mt-0.5 text-pretty">{briefing.turningPoint}</p>
              </li>
              <li>
                <span className="font-bold text-chart-3">Pressure index</span>
                <p className="mt-0.5 text-pretty">{briefing.pressure}</p>
              </li>
              <li>
                <span className="font-bold text-chart-2">Watch next</span>
                <p className="mt-0.5 text-pretty">{briefing.watchNext}</p>
              </li>
            </ul>
          </div>
        </div>
      )}

      {failed && !briefing && (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          Briefing unavailable right now — try again in a few balls.
        </p>
      )}
    </div>
  )
}
