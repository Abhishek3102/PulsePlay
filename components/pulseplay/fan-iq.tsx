'use client'

import type { FanRow } from '@/lib/types'

export function FanIQ({ leaderboard }: { leaderboard: FanRow[] }) {
  const sorted = [...leaderboard].sort((a, b) => b.iq - a.iq)
  const me = sorted.find((f) => f.id === 'demo-fan')
  const myRank = me ? sorted.findIndex((f) => f.id === me.id) + 1 : null

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-tight">Fan IQ leaderboard</h2>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          This match
        </span>
      </div>

      <ul className="mt-4 space-y-1">
        {sorted.slice(0, 5).map((f, i) => (
          <li
            key={f.id}
            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-sm ${
              f.id === 'demo-fan' ? 'bg-accent font-semibold text-accent-foreground' : ''
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-5 text-xs font-bold text-muted-foreground">
                {String(i + 1).padStart(2, '0')}
              </span>
              {f.name}
            </span>
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-sm">{f.iq.toLocaleString()}</span>
              <span className="font-mono text-[11px] text-chart-2">{f.xp.toLocaleString()} XP</span>
            </span>
          </li>
        ))}
        {myRank != null && myRank > 5 && me && (
          <li className="flex items-center justify-between rounded-lg bg-accent px-2.5 py-2 text-sm font-semibold text-accent-foreground">
            <span className="flex items-center gap-2">
              <span className="w-5 text-xs font-bold text-muted-foreground">{myRank}</span>
              You
            </span>
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-sm">{me.iq.toLocaleString()}</span>
              <span className="font-mono text-[11px] text-chart-2">{me.xp.toLocaleString()} XP</span>
            </span>
          </li>
        )}
      </ul>
    </section>
  )
}
