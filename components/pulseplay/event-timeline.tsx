'use client'

import type { EventRow } from '@/lib/types'

const TYPE_STYLES: Record<string, string> = {
  wicket: 'bg-destructive/15 text-destructive border-destructive/30',
  six: 'bg-primary/15 text-primary border-primary/30',
  four: 'bg-chart-2/15 text-chart-2 border-chart-2/30',
  run: 'bg-muted text-muted-foreground border-border',
  dot: 'bg-muted text-muted-foreground border-border',
}

export function EventTimeline({ events }: { events: EventRow[] }) {
  const recent = events.slice(-14).reverse()
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        Ball-by-ball timeline
      </h2>
      <ol className="mt-4 space-y-2.5">
        {recent.map((e) => (
          <li key={e.id} className="flex items-start gap-3">
            <span
              className={`mt-0.5 shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                TYPE_STYLES[e.type] ?? TYPE_STYLES.dot
              }`}
            >
              {e.over}.{e.ballInOver}
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">{e.text}</p>
          </li>
        ))}
        {recent.length === 0 && (
          <li className="text-sm text-muted-foreground">Waiting for the first ball…</li>
        )}
      </ol>
    </section>
  )
}
