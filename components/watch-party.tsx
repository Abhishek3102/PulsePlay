'use client'

import { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import { Camera, CameraOff, Heart, Mic, MicOff, MonitorUp, PartyPopper, PhoneOff, ThumbsUp, Flame } from 'lucide-react'
import type { FanMessageRow } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Room = { id: number; name: string; host: string }

type WatchPartyData = {
  rooms: Room[]
  room: Room
  messages: FanMessageRow[]
}

// Simulated remote participants for the demo (no WebRTC signaling yet).
const PARTICIPANTS = [
  { id: 'bot-1', name: 'CoverDriver_99', initials: 'CD' },
  { id: 'bot-2', name: 'YorkerYash', initials: 'YY' },
  { id: 'bot-3', name: 'MidwicketMaven', initials: 'MM' },
  { id: 'bot-4', name: 'GullyGeek', initials: 'GG' },
]

const REACTIONS = [
  { key: 'heart', label: 'Love it', Icon: Heart },
  { key: 'thumbs', label: 'Nice', Icon: ThumbsUp },
  { key: 'fire', label: 'On fire', Icon: Flame },
  { key: 'party', label: 'Celebration', Icon: PartyPopper },
] as const

type FloatingReaction = { id: number; key: string; left: number }

export function WatchParty() {
  const { data, mutate } = useSWR<WatchPartyData>('/api/watchparty', fetcher, {
    refreshInterval: 5000,
  })
  const [activeRoomId, setActiveRoomId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')
  const [floating, setFloating] = useState<FloatingReaction[]>([])
  const chatRef = useRef<HTMLDivElement>(null)
  const shareVideoRef = useRef<HTMLVideoElement>(null)
  const shareStreamRef = useRef<MediaStream | null>(null)

  const rooms = data?.rooms ?? []
  const room = rooms.find((r) => r.id === activeRoomId) ?? data?.room
  const messages = data?.messages ?? []

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight })
  }, [messages.length])

  useEffect(() => {
    return () => shareStreamRef.current?.getTracks().forEach((t) => t.stop())
  }, [])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending || !room) return
    setSending(true)
    setInput('')
    try {
      await fetch('/api/watchparty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'message', roomId: room.id, text }),
      })
      await mutate()
    } finally {
      setSending(false)
    }
  }

  async function createRoom(e: React.FormEvent) {
    e.preventDefault()
    const name = newRoomName.trim()
    if (!name) return
    const res = await fetch('/api/watchparty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'create-room', name }),
    })
    const data = await res.json()
    if (data.room) {
      setActiveRoomId(data.room.id)
      setNewRoomName('')
      await mutate()
    }
  }

  function react(key: string) {
    const id = Date.now() + Math.random()
    setFloating((f) => [...f, { id, key, left: 20 + Math.random() * 60 }])
    setTimeout(() => setFloating((f) => f.filter((r) => r.id !== id)), 2500)
  }

  async function toggleShare() {
    if (sharing) {
      shareStreamRef.current?.getTracks().forEach((t) => t.stop())
      shareStreamRef.current = null
      setSharing(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      shareStreamRef.current = stream
      setSharing(true)
      if (shareVideoRef.current) {
        shareVideoRef.current.srcObject = stream
        await shareVideoRef.current.play().catch(() => {})
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setSharing(false)
        shareStreamRef.current = null
      })
    } catch {
      // User cancelled the picker or permission was denied — no-op.
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Room list */}
      <aside className="space-y-3 lg:col-span-1">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Watch party rooms
          </h2>
          <ul className="mt-4 space-y-2">
            {rooms.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => setActiveRoomId(r.id)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                    room?.id === r.id
                      ? 'border-primary/50 bg-primary/10 font-semibold text-primary'
                      : 'border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground'
                  }`}
                >
                  {r.name}
                  <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground">
                    {r.host === 'demo-fan' ? 'Hosted by you' : 'Hosted by a friend'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={createRoom} className="mt-4 flex gap-2 border-t border-border pt-4">
            <input
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="New room name"
              aria-label="New watch party room name"
              className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              disabled={!newRoomName.trim()}
            >
              Create
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            In this room
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center justify-between">
              <span className="font-semibold text-primary">You</span>
              <span className="text-[11px] text-muted-foreground">host</span>
            </li>
            {PARTICIPANTS.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-muted-foreground">
                <span>{p.name}</span>
                <span className="flex items-center gap-1 text-[11px]">
                  <Mic className="h-3 w-3" /> connected
                </span>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* Stage + chat */}
      <div className="space-y-5 lg:col-span-2">
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">{room?.name ?? 'Watch party'}</h2>
              <p className="text-xs text-muted-foreground">
                India vs Australia · synced to the live demo match
              </p>
            </div>
            <button
              onClick={() => {
                setMicOn(false)
                setCamOn(false)
              }}
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/20"
            >
              <PhoneOff className="h-4 w-4" />
              <span className="sr-only">Leave room</span>
            </button>
          </div>

          {/* Video grid */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className="relative flex aspect-video items-center justify-center rounded-xl border border-primary/40 bg-primary/5">
              <span className="font-mono text-2xl font-semibold text-primary">YOU</span>
              <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-background/80 px-2 py-0.5 text-[11px]">
                {micOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3 text-destructive" />}
                {camOn ? <Camera className="h-3 w-3" /> : <CameraOff className="h-3 w-3 text-muted-foreground" />}
              </span>
            </div>
            {sharing && (
              <div className="relative aspect-video overflow-hidden rounded-xl border border-chart-2/50 bg-background">
                <video ref={shareVideoRef} muted autoPlay playsInline className="h-full w-full object-contain" />
                <span className="absolute bottom-2 left-2 rounded-full bg-background/80 px-2 py-0.5 text-[11px] text-chart-2">
                  Your screen
                </span>
              </div>
            )}
            {PARTICIPANTS.slice(0, sharing ? 3 : 5).map((p) => (
              <div
                key={p.id}
                className="relative flex aspect-video items-center justify-center rounded-xl border border-border bg-muted"
              >
                <span className="font-mono text-xl font-semibold text-muted-foreground">{p.initials}</span>
                <span className="absolute bottom-2 left-2 rounded-full bg-background/80 px-2 py-0.5 text-[11px] text-muted-foreground">
                  {p.name}
                </span>
              </div>
            ))}
          </div>

          {/* Controls + reactions */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMicOn((v) => !v)}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                micOn
                  ? 'border-border bg-background text-foreground'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
              }`}
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              <span className="ml-1.5">{micOn ? 'Mute' : 'Unmute'}</span>
            </button>
            <button
              onClick={() => setCamOn((v) => !v)}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                camOn
                  ? 'border-border bg-background text-foreground'
                  : 'border-border bg-background text-muted-foreground'
              }`}
            >
              {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
              <span className="ml-1.5">{camOn ? 'Stop video' : 'Start video'}</span>
            </button>
            <button
              onClick={toggleShare}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                sharing
                  ? 'border-chart-2/50 bg-chart-2/10 text-chart-2'
                  : 'border-border bg-background text-foreground'
              }`}
            >
              <MonitorUp className="h-4 w-4" />
              <span className="ml-1.5">{sharing ? 'Stop sharing' : 'Share screen'}</span>
            </button>
            <div className="ml-auto flex gap-1.5">
              {REACTIONS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => react(key)}
                  aria-label={`React: ${label}`}
                  className="rounded-xl border border-border bg-background p-2 text-muted-foreground transition hover:border-primary/40 hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Floating reactions */}
          <div className="pointer-events-none absolute inset-0">
            {floating.map((r) => {
              const Icon = REACTIONS.find((x) => x.key === r.key)?.Icon ?? Heart
              return (
                <span
                  key={r.id}
                  className="absolute bottom-16 animate-bounce text-primary"
                  style={{ left: `${r.left}%` }}
                >
                  <Icon className="h-6 w-6" />
                </span>
              )
            })}
          </div>
        </section>

        {/* Room chat */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Room chat
          </h2>
          <div ref={chatRef} className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div key={m.id} className="text-sm">
                <span className={`font-semibold ${m.userId === 'demo-fan' ? 'text-primary' : 'text-foreground'}`}>
                  {m.name}
                </span>
                <span className="text-muted-foreground"> · </span>
                <span className="text-muted-foreground">{m.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Discuss the moment with the room…"
              aria-label="Watch party room chat message"
              className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
