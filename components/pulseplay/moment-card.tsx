'use client'

import type { MomentRow } from '@/lib/types'

export function MomentCard({ moment }: { moment: MomentRow }) {
  const high = moment.impact === 'high'
  return (
    <article
      className={`rounded-2xl border p-4 ${
        high ? 'border-primary/40 bg-primary/5' : 'border-border bg-card'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
            high ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
          }`}
        >
          {high ? 'High impact' : 'Insight'}
        </span>
        <span className="text-[11px] text-muted-foreground">AI Match Brain</span>
      </div>
      <h3 className="mt-2 text-balance text-base font-semibold">{moment.title}</h3>
      <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
        {moment.body}
      </p>
    </article>
  )
}
