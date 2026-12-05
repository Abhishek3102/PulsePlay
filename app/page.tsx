'use client'

import useSWR from 'swr'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/pulseplay/site-chrome'
import { Scoreboard } from '@/components/pulseplay/scoreboard'
import { EventTimeline } from '@/components/pulseplay/event-timeline'
import { MomentCard } from '@/components/pulseplay/moment-card'
import { TacticalArena } from '@/components/pulseplay/tactical-arena'
import { FanRoom } from '@/components/pulseplay/fan-room'
import { MatchCompanion } from '@/components/pulseplay/match-companion'
import { RuleCheck } from '@/components/pulseplay/rulecheck'
import { FanIQ } from '@/components/pulseplay/fan-iq'
import { HotTakes } from '@/components/pulseplay/hot-takes'
import { BlitzDuel } from '@/components/pulseplay/blitz-duel'
import { CatchUp } from '@/components/pulseplay/catch-up'
import { FeatureTour } from '@/components/pulseplay/feature-tour'
import { MATCH_TOUR } from '@/lib/tour'
import type { MatchStateResponse } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function Page() {
  const { data, mutate } = useSWR<MatchStateResponse>('/api/match', fetcher, {
    refreshInterval: 4000,
  })

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="match" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              01 / Matchday
            </p>
            <h1 className="text-gradient mt-1 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              Match Centre
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Follow the action, read the game and make your next call.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CatchUp />
            <Link
              href="/watchparty"
              className="bg-gradient-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition hover:opacity-90"
            >
              Explore watch parties
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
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
                  <BlitzDuel />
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
      <FeatureTour tour={MATCH_TOUR} />
    </div>
  )
}
