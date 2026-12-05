import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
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
  )
}
