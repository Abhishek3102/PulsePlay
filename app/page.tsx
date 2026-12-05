'use client'

import useSWR from 'swr'
import Link from 'next/link'
<<<<<<< HEAD
=======
import { ArrowRight } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/pulseplay/site-chrome'
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
import { Scoreboard } from '@/components/pulseplay/scoreboard'
import { EventTimeline } from '@/components/pulseplay/event-timeline'
import { MomentCard } from '@/components/pulseplay/moment-card'
import { TacticalArena } from '@/components/pulseplay/tactical-arena'
import { FanRoom } from '@/components/pulseplay/fan-room'
import { MatchCompanion } from '@/components/pulseplay/match-companion'
import { RuleCheck } from '@/components/pulseplay/rulecheck'
import { FanIQ } from '@/components/pulseplay/fan-iq'
<<<<<<< HEAD
=======
import { HotTakes } from '@/components/pulseplay/hot-takes'
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
import type { MatchStateResponse } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function Page() {
  const { data, mutate } = useSWR<MatchStateResponse>('/api/match', fetcher, {
    refreshInterval: 4000,
  })

  return (
<<<<<<< HEAD
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Pulse<span className="text-primary">Play</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Don&apos;t just watch the game. Understand it, predict it, discuss it.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/watchparty"
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Watch Party
          </Link>
          <p className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
            Demo match · simulated feed, clearly labeled
          </p>
        </div>
      </header>

      {!data && (
        <p className="mt-10 text-sm text-muted-foreground">Loading the match center…</p>
      )}

      {data && (
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <Scoreboard match={data.match} />
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-5">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                  AI Match Brain
                </h2>
                {data.moments.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    The Match Brain is watching for moments worth explaining.
                  </p>
                )}
                {[...data.moments].reverse().slice(0, 4).map((m) => (
                  <MomentCard key={m.id} moment={m} />
                ))}
              </div>
              <div className="space-y-5">
                <EventTimeline events={data.events} />
                <TacticalArena
                  openPredictions={data.openPredictions}
                  resolvedPredictions={data.resolvedPredictions}
                  onChanged={() => mutate()}
                />
              </div>
            </div>
            <RuleCheck />
          </div>

          <div className="space-y-5">
            <FanIQ leaderboard={data.leaderboard} />
            <MatchCompanion matchId={data.match.id} />
            <FanRoom />
          </div>
        </div>
      )}
    </main>
=======
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="match" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              01 / Matchday
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              Match Centre
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Follow the action, read the game and make your next call.
            </p>
          </div>
          <Link
            href="/watchparty"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Explore watch parties
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!data && <p className="mt-10 text-sm text-muted-foreground">Loading the match centre…</p>}

        {data && (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <Scoreboard match={data.match} />
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-5">
                  <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    <span aria-hidden="true">✦</span> AI Match Brain
                  </h2>
                  {data.moments.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      The Match Brain is watching for moments worth explaining.
                    </p>
                  )}
                  {[...data.moments].reverse().slice(0, 4).map((m) => (
                    <MomentCard key={m.id} moment={m} />
                  ))}
                </div>
                <div className="space-y-5">
                  <TacticalArena
                    openPredictions={data.openPredictions}
                    resolvedPredictions={data.resolvedPredictions}
                    voteCounts={data.voteCounts ?? {}}
                    onChanged={() => mutate()}
                  />
                  <EventTimeline events={data.events} />
                </div>
              </div>
              <HotTakes />
              <RuleCheck />
            </div>

            <div className="space-y-5">
              <FanRoom />
              <FanIQ leaderboard={data.leaderboard} />
              <MatchCompanion matchId={data.match.id} />
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
  )
}

