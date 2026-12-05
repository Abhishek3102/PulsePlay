'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Mic, MonitorUp, Plus, Search, Users } from 'lucide-react'

type RoomRow = { id: number; name: string; host: string; matchId: number }

const fetcher = (url: string) => fetch(url).then((r) => r.json())

// Deterministic pseudo-capacity so cards feel alive without a presence backend.
function seats(id: number) {
  const joined = 3 + (id * 7) % 9
  return { joined, total: 12 }
}

export function WatchLanding() {
  const router = useRouter()
  const { data, mutate } = useSWR<{ rooms: RoomRow[] }>('/api/watchparty', fetcher)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'video' | 'voice'>('all')
  const [creating, setCreating] = useState(false)

  const rooms = data?.rooms ?? []
  const featured = rooms[0]
  const rest = rooms.slice(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rest.filter((r) => r.name.toLowerCase().includes(q))
  }, [rest, query])

  async function createRoom() {
    if (creating) return
    setCreating(true)
    try {
      const res = await fetch('/api/watchparty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'create-room', name: `Room by You · ${rooms.length + 1}` }),
      })
      const data = await res.json()
      if (data.room?.id) router.push(`/watchparty?room=${data.room.id}`)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-8">
      {featured && (
        <section className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground">
          <img
            src="/images/watch-party-hero.png"
            alt="Cricket fans celebrating in a stadium stand"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/85 to-primary/30" aria-hidden="true" />
          <div className="relative px-6 py-8 md:px-8 md:py-10">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
                Featured room
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" /> Live now
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              {featured.name}
            </h2>
            <p className="mt-1 max-w-md text-sm text-primary-foreground/80">
              Big reactions, friendly rivalry and ball-by-ball chat with fans watching the same over.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={() => router.push(`/watchparty?room=${featured.id}`)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-foreground px-4 py-2.5 text-sm font-bold text-primary transition hover:opacity-90"
              >
                Join room <span aria-hidden="true">↗</span>
              </button>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-foreground/80">
                IND vs AUS · 6 / 12 fans · Video + voice
              </p>
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Live rooms</h2>
            <p className="text-sm text-muted-foreground">
              {rooms.length} room{rooms.length === 1 ? '' : 's'} for India vs Australia
              {featured ? ', including the featured room' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rooms…"
                aria-label="Search rooms"
                className="w-48 rounded-xl border border-input bg-card py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
              />
            </label>
            <button
              onClick={createRoom}
              disabled={creating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {creating ? 'Creating…' : 'Create room'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ['all', 'All rooms'],
              ['video', 'Video + voice'],
              ['voice', 'Voice only'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((room) => {
            const s = seats(room.id)
            const video = room.id % 2 === 0
            return (
              <article key={room.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    {video ? <MonitorUp className="h-4.5 w-4.5" aria-hidden="true" /> : <Mic className="h-4.5 w-4.5" aria-hidden="true" />}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    {video ? 'Video + voice' : 'Voice only'}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold tracking-tight">{room.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  {video
                    ? 'A laid-back space to follow the chase together.'
                    : 'Field placements, bowling changes and live analysis.'}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Hosted by {room.host === 'demo-fan' ? 'You' : room.host} · IND vs AUS
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.joined} / {s.total} fans
                  </span>
                  <button
                    onClick={() => router.push(`/watchparty?room=${room.id}`)}
                    className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                  >
                    Join <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </article>
            )
          })}
          {filtered.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No rooms match your search. Create one and invite your crowd.
            </p>
          )}
        </div>

        <p className="mt-5 flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-xs text-muted-foreground">
          <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
          You choose when to turn on your mic, camera or screen share.
        </p>
      </section>
    </div>
  )
}

