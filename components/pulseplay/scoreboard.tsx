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
<<<<<<< HEAD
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
=======
    <section className="overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-sm">
      <div className="flex items-center justify-between gap-3 px-5 pt-4 md:px-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
          <span className={`h-1.5 w-1.5 rounded-full ${completed ? 'bg-primary-foreground/60' : 'animate-pulse bg-lime-300'}`} />
          {completed ? (won ? 'Result' : 'Completed') : 'Live state'}
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-foreground/70">
          T20 cricket / demo match
        </p>
      </div>

      <div className="grid gap-3 px-5 py-5 sm:grid-cols-2 md:px-6">
        <div className="rounded-xl bg-primary-foreground/10 p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-foreground/70">
            {match.battingTeam === match.teamA ? 'IND' : 'AUS'} · {match.teamA === match.battingTeam ? match.teamA : match.teamB}
          </p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-tight md:text-5xl">
            {match.battingTeam === match.teamA ? match.score : '—'}
          </p>
          <p className="mt-1 text-xs text-primary-foreground/70">
            {match.battingTeam === match.teamA
              ? `${overs(match.balls)} / 20 overs · chasing`
              : 'Yet to bat'}
          </p>
        </div>
        <div className="rounded-xl bg-primary-foreground/10 p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-foreground/70">
            {match.battingTeam === match.teamB ? 'IND' : 'AUS'} · {match.teamB === match.battingTeam ? match.teamB : match.teamB}
          </p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-tight md:text-5xl">
            {match.battingTeam === match.teamB ? match.score : match.target != null ? `${match.target - 1}` : '—'}
            <span className="text-primary-foreground/60">/6</span>
          </p>
          <p className="mt-1 text-xs text-primary-foreground/70">
            {match.battingTeam === match.teamB
              ? `${overs(match.balls)} / 20 overs · batting`
              : '20 / 20 overs · innings complete'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary-foreground/15 px-5 py-3.5 md:px-6">
        <p className="text-sm font-semibold">
          {need != null && !completed
            ? `${match.battingTeam} need ${need} from ${ballsLeft} balls`
            : won
              ? `${match.battingTeam} won the demo match`
              : 'Match in progress'}
        </p>
        <p className="text-xs text-primary-foreground/70">
          {match.target != null ? `Target ${match.target}` : ''}
          {rrr != null && !completed ? ` · Required rate ${rrr}` : ''}
        </p>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
      </div>
    </section>
  )
}

