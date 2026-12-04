'use client'

import type { MatchRow } from '@/lib/types'

function overs(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`
}

export function Scoreboard({ match }: { match: MatchRow }) {
  const need = match.target != null ? Math.max(match.target - match.score, 0) : null
  const ballsLeft = 120 - match.balls
  const rrr = need != null && ballsLeft > 0 ? ((need * 6) / ballsLeft).toFixed(1) : null
  const completed = match.status === 'completed'
  const won = completed && need != null && need <= 0

  return (
    <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {match.teamA} vs {match.teamB} · {match.format}
        </p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            completed ? 'bg-muted text-muted-foreground' : 'bg-primary/15 text-primary'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${completed ? 'bg-muted-foreground' : 'animate-pulse bg-primary'}`}
          />
          {completed ? (won ? 'India won' : 'Completed') : 'Live · demo simulation'}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="text-sm text-muted-foreground">{match.battingTeam}</p>
          <p className="font-mono text-4xl font-semibold tracking-tight md:text-5xl">
            {match.score}
            <span className="text-muted-foreground">/{match.wickets}</span>
          </p>
        </div>
        <div className="pb-1 font-mono text-sm text-muted-foreground">
          {overs(match.balls)} ov
          {match.target != null && (
            <span className="ml-3 text-foreground">Target {match.target}</span>
          )}
        </div>
        {need != null && !completed && (
          <div className="pb-1 text-sm">
            <p className="text-muted-foreground">Need</p>
            <p className="font-mono text-lg font-semibold text-primary">
              {need} from {ballsLeft}
            </p>
          </div>
        )}
        {rrr != null && !completed && (
          <div className="pb-1 text-sm">
            <p className="text-muted-foreground">Req. rate</p>
            <p className="font-mono text-lg font-semibold">{rrr}</p>
          </div>
        )}
      </div>
    </section>
  )
}
