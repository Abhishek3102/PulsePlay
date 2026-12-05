'use client'

import type { FanRow } from '@/lib/types'

export function FanIQ({ leaderboard }: { leaderboard: FanRow[] }) {
  const sorted = [...leaderboard].sort((a, b) => b.iq - a.iq)
  const me = sorted.find((f) => f.id === 'demo-fan')
<<<<<<< HEAD
  const rank = me ? sorted.findIndex((f) => f.id === me.id) + 1 : null
  const accuracy = me && me.total > 0 ? Math.round((me.correct / me.total) * 100) : null

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        Fan IQ
      </h2>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-muted p-3">
          <p className="font-mono text-2xl font-semibold text-primary">{me?.iq ?? 1000}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
            IQ points
          </p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <p className="font-mono text-2xl font-semibold">{accuracy != null ? `${accuracy}%` : '—'}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">Accuracy</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <p className="font-mono text-2xl font-semibold">{me?.streak ?? 0}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">Streak</p>
        </div>
      </div>
      {rank != null && (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Community rank #{rank} of {sorted.length}
        </p>
      )}
      <ul className="mt-4 space-y-2 border-t border-border pt-4">
        {sorted.slice(0, 5).map((f, i) => (
          <li key={f.id} className="flex items-center justify-between text-sm">
            <span className={f.id === 'demo-fan' ? 'font-semibold text-primary' : 'text-muted-foreground'}>
              {i + 1}. {f.name}
            </span>
            <span className="font-mono text-muted-foreground">{f.iq}</span>
          </li>
        ))}
=======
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
            <span className="font-mono text-sm">{f.iq.toLocaleString()}</span>
          </li>
        ))}
        {myRank != null && myRank > 5 && me && (
          <li className="flex items-center justify-between rounded-lg bg-accent px-2.5 py-2 text-sm font-semibold text-accent-foreground">
            <span className="flex items-center gap-2">
              <span className="w-5 text-xs font-bold text-muted-foreground">{myRank}</span>
              You
            </span>
            <span className="font-mono text-sm">{me.iq.toLocaleString()}</span>
          </li>
        )}
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
      </ul>
    </section>
  )
}

