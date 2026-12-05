import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
<<<<<<< HEAD
=======
import { SiteFooter, SiteHeader } from '@/components/pulseplay/site-chrome'
import { WatchLanding } from '@/components/pulseplay/watch-landing'
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
import { WatchParty } from '@/components/watch-party'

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
<<<<<<< HEAD
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to match center
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
            Watch <span className="text-primary">Party</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rooms, room chat, reactions, and screen sharing — synced to the live demo match.
          </p>
        </div>
        <p className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
          Demo match · simulated feed, clearly labeled
        </p>
      </header>

      <div className="mt-8">
        <WatchParty initialRoomId={initialRoomId} />
      </div>
    </main>
=======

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
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-balance md:text-4xl">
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
    </div>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
  )
}

