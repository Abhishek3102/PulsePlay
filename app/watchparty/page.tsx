import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/pulseplay/site-chrome'
import { WatchLanding } from '@/components/pulseplay/watch-landing'
import { WatchParty } from '@/components/watch-party'
import { FeatureTour } from '@/components/pulseplay/feature-tour'
import { WATCH_TOUR } from '@/lib/tour'

export const metadata = {
  title: 'Watch Party · PulsePlay',
  description: 'Watch the match together with rooms, chat, reactions, and screen sharing.',
}

export default async function WatchPartyPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>
}) {
  const { room } = await searchParams
  const initialRoomId = room ? Number(room) : null

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="watch" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
        {initialRoomId == null ? (
          <>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                02 / Watch together
              </p>
              <h1 className="text-gradient mt-1 text-3xl font-bold tracking-tight text-balance md:text-4xl">
                Watch Party
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Find your crowd for the match, or start a room of your own.
              </p>
            </div>
            <div className="mt-8">
              <WatchLanding />
            </div>
          </>
        ) : (
          <>
            <Link
              href="/watchparty"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All watch parties
            </Link>
            <div className="mt-4">
              <WatchParty initialRoomId={initialRoomId} />
            </div>
          </>
        )}
      </main>
      <SiteFooter />
      <FeatureTour tour={WATCH_TOUR} />
    </div>
  )
}
