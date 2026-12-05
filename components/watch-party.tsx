'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import {
  Camera,
  CameraOff,
  Heart,
  Mic,
  MicOff,
  MonitorUp,
  PartyPopper,
  Phone,
  PhoneOff,
  ThumbsUp,
  Flame,
} from 'lucide-react'
import type { Socket } from 'socket.io-client'
import { useSocket } from '@/components/socket-provider'
import type { FanMessageRow } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Room = { id: number; name: string; host: string }

type WatchPartyData = {
  rooms: Room[]
  room: Room
  messages: FanMessageRow[]
}

type RoomUser = { id: string; name: string }

type PeerEntry = { peerID: string; peer: any }

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' },
    // Free public TURN relays (Metered OpenRelay) so calls work behind strict NATs/corporate firewalls.
    { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
    {
      urls: 'turn:openrelay.metered.ca:443?transport=tcp',
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
  ],
}

const REACTIONS = [
  { key: 'heart', label: 'Love it', Icon: Heart },
  { key: 'thumbs', label: 'Nice', Icon: ThumbsUp },
  { key: 'fire', label: 'On fire', Icon: Flame },
  { key: 'party', label: 'Celebration', Icon: PartyPopper },
] as const

type FloatingReaction = { id: number; key: string; left: number; mine: boolean }

function RemoteVideo({ stream }: { stream: MediaStream | null }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream
      ref.current.play().catch(() => {})
    }
  }, [stream])
  return <video ref={ref} autoPlay playsInline className="h-full w-full object-cover" />
}

export function WatchParty({ initialRoomId }: { initialRoomId?: number | null }) {
  const socket = useSocket()
  const { data, mutate } = useSWR<WatchPartyData>('/api/watchparty', fetcher)
  const [activeRoomId, setActiveRoomId] = useState<number | null>(initialRoomId ?? null)
  const [connected, setConnected] = useState(false)
  const [input, setInput] = useState('')
  const [chat, setChat] = useState<{ id: string; name: string; text: string; mine: boolean }[]>([])
  const [roomUsers, setRoomUsers] = useState<RoomUser[]>([])
  const [inCall, setInCall] = useState(false)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [sharing, setSharing] = useState(false)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({})
  const [screenStreams, setScreenStreams] = useState<Record<string, MediaStream>>({})
  const [newRoomName, setNewRoomName] = useState('')
  const [floating, setFloating] = useState<FloatingReaction[]>([])
  const [copied, setCopied] = useState<'link' | 'code' | null>(null)

  const chatRef = useRef<HTMLDivElement>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const camTrackRef = useRef<MediaStreamTrack | null>(null)
  const peersRef = useRef<PeerEntry[]>([])
  const screenTrackRef = useRef<MediaStreamTrack | null>(null)
  const socketRef = useRef<Socket | null>(null)
  const roomRef = useRef<number | null>(null)
  const nameRef = useRef('You')

  const rooms = data?.rooms ?? []
  const room = rooms.find((r) => r.id === activeRoomId) ?? data?.room

  useEffect(() => {
    socketRef.current = socket
  }, [socket])

  useEffect(() => {
    roomRef.current = room?.id ?? null
  }, [room?.id])

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight })
  }, [chat.length])

  // --- Socket lifecycle + room listeners ---
  useEffect(() => {
    if (!socket) return
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)
    const onRoomUsers = ({ users }: { users: RoomUser[] }) => setRoomUsers(users)
    const onUserJoined = (u: RoomUser) =>
      setRoomUsers((prev) => (prev.some((p) => p.id === u.id) ? prev : [...prev, u]))
    const onUserLeft = ({ id }: { id: string }) => {
      setRoomUsers((prev) => prev.filter((p) => p.id !== id))
      setRemoteStreams((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      setScreenStreams((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
    const onMessage = (m: { id: string; userId: string; name: string; text: string }) => {
      if (m.userId === socket.id) return
      setChat((prev) => [...prev.slice(-100), { id: m.id, name: m.name, text: m.text, mine: false }])
    }
    const onReaction = ({ key, from }: { key: string; from: string }) => {
      const id = Date.now() + Math.random()
      setFloating((f) => [...f, { id, key, left: 20 + Math.random() * 60, mine: false }])
      void from
      setTimeout(() => setFloating((f) => f.filter((r) => r.id !== id)), 2500)
    }
    const onScreen = ({ id, sharing: isSharing }: { id: string; sharing: boolean }) => {
      setScreenStreams((prev) => {
        const next = { ...prev }
        if (!isSharing) delete next[id]
        return next
      })
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('wp:room-users', onRoomUsers)
    socket.on('wp:user-joined', onUserJoined)
    socket.on('wp:user-left', onUserLeft)
    socket.on('wp:message', onMessage)
    socket.on('wp:reaction', onReaction)
    socket.on('wp:screen', onScreen)
    if (socket.connected) onConnect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('wp:room-users', onRoomUsers)
      socket.off('wp:user-joined', onUserJoined)
      socket.off('wp:user-left', onUserLeft)
      socket.off('wp:message', onMessage)
      socket.off('wp:reaction', onReaction)
      socket.off('wp:screen', onScreen)
    }
  }, [socket])

  // Join the active room over the socket (re-join when it changes).
  useEffect(() => {
    if (!socket || !room || !connected) return
    socket.emit('wp:join', { roomId: room.id, name: 'You' })
    setChat([])
    const seed = data?.messages ?? []
    setChat(seed.map((m) => ({ id: String(m.id), name: m.name, text: m.text, mine: m.userId === 'demo-fan' })))
    return () => {
      socket.emit('wp:leave')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, room?.id, connected])

  // --- simple-peer mesh helpers ---
  const createPeer = useCallback((userToSignal: string, stream: MediaStream) => {
    const s = socketRef.current
    if (!s) return null
    const peer = new (window as any).SimplePeer({ initiator: true, trickle: false, stream })
    peer.on('signal', (signal: unknown) => {
      s.emit('voice:offer', { to: userToSignal, offer: signal })
    })
    peer.on('stream', (remote: MediaStream) => {
      const screenTrack = remote.getVideoTracks()[0]
      if (screenTrack && screenTrack.label !== '') {
        // Label is empty for camera tracks; treat labeled video as screen share.
      }
      setRemoteStreams((prev) => ({ ...prev, [userToSignal]: remote }))
    })
    peer.on('close', () => {
      setRemoteStreams((prev) => {
        const next = { ...prev }
        delete next[userToSignal]
        return next
      })
    })
    return peer
  }, [])

  const addPeer = useCallback((incomingSignal: unknown, callerID: string, stream: MediaStream) => {
    const s = socketRef.current
    if (!s) return null
    const peer = new (window as any).SimplePeer({ initiator: false, trickle: false, stream })
    peer.on('signal', (signal: unknown) => {
      s.emit('voice:answer', { to: callerID, answer: signal })
    })
    peer.on('stream', (remote: MediaStream) => {
      setRemoteStreams((prev) => ({ ...prev, [callerID]: remote }))
    })
    peer.on('close', () => {
      setRemoteStreams((prev) => {
        const next = { ...prev }
        delete next[callerID]
        return next
      })
    })
    peer.signal(incomingSignal)
    return peer
  }, [])

  const joinCall = useCallback(async () => {
    const s = socketRef.current
    const roomId = roomRef.current
    if (!s || !roomId || inCall) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      localStreamRef.current = stream
      camTrackRef.current = stream.getVideoTracks()[0] ?? null
      setLocalStream(stream)
      setInCall(true)
      setMicOn(true)
      setCamOn(true)

      const PeerCtor = (await import('simple-peer')).default
      ;(window as any).SimplePeer = PeerCtor

      const onUserConnected = ({ userId }: { userId: string }) => {
        if (peersRef.current.some((p) => p.peerID === userId)) return
        const peer = createPeer(userId, stream)
        if (peer) peersRef.current.push({ peerID: userId, peer })
      }
      const onOffer = ({ from, offer }: { from: string; offer: unknown }) => {
        if (peersRef.current.some((p) => p.peerID === from)) return
        const peer = addPeer(offer, from, stream)
        if (peer) peersRef.current.push({ peerID: from, peer })
      }
      const onAnswer = ({ from, answer }: { from: string; answer: unknown }) => {
        peersRef.current.find((p) => p.peerID === from)?.peer.signal(answer)
      }
      const onIce = ({ from, candidate }: { from: string; candidate: unknown }) => {
        peersRef.current.find((p) => p.peerID === from)?.peer.signal(candidate)
      }
      const onPeerLeft = ({ userId }: { userId: string }) => {
        const entry = peersRef.current.find((p) => p.peerID === userId)
        if (entry) {
          entry.peer.destroy()
          peersRef.current = peersRef.current.filter((p) => p.peerID !== userId)
        }
        setRemoteStreams((prev) => {
          const next = { ...prev }
          delete next[userId]
          return next
        })
      }

      s.on('voice:user-connected', onUserConnected)
      s.on('voice:offer', onOffer)
      s.on('voice:answer', onAnswer)
      s.on('voice:ice-candidate', onIce)
      s.on('voice:user-left', onPeerLeft)

      s.emit('voice:join', { roomId })
    } catch {
      // Microphone/camera permission denied — stay in the room without media.
    }
  }, [inCall, createPeer, addPeer])

  const leaveCall = useCallback(() => {
    const s = socketRef.current
    const roomId = roomRef.current
    if (s && roomId) s.emit('voice:leave', { roomId })
    peersRef.current.forEach(({ peer }) => peer.destroy())
    peersRef.current = []
    localStreamRef.current?.getTracks().forEach((t) => t.stop())
    localStreamRef.current = null
    camTrackRef.current = null
    screenTrackRef.current = null
    setLocalStream(null)
    setRemoteStreams({})
    setScreenStreams({})
    setInCall(false)
    setSharing(false)
  }, [])

  // Detach media listeners when leaving the room or unmounting.
  useEffect(() => {
    return () => {
      const s = socketRef.current
      if (s) {
        s.off('voice:user-connected')
        s.off('voice:offer')
        s.off('voice:answer')
        s.off('voice:ice-candidate')
        s.off('voice:user-left')
      }
      peersRef.current.forEach(({ peer }) => peer.destroy())
      peersRef.current = []
      localStreamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [room?.id])

  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream
      localVideoRef.current.play().catch(() => {})
    }
  }, [localStream])

  function toggleMic() {
    const track = localStreamRef.current?.getAudioTracks()[0]
    if (track) {
      track.enabled = !track.enabled
      setMicOn(track.enabled)
    }
  }

  function toggleCam() {
    const track = localStreamRef.current?.getVideoTracks()[0]
    if (track) {
      track.enabled = !track.enabled
      setCamOn(track.enabled)
    }
  }

  async function toggleShare() {
    const roomId = roomRef.current
    if (!roomId) return
    if (sharing) {
      screenTrackRef.current?.stop()
      screenTrackRef.current = null
      setSharing(false)
      socketRef.current?.emit('wp:screen', { roomId, sharing: false })
      if (camTrackRef.current) {
        for (const { peer } of peersRef.current) {
          const sender = peer._pc?.getSenders().find((s: RTCRtpSender) => s.track?.kind === 'video')
          if (sender) await sender.replaceTrack(camTrackRef.current)
        }
        setLocalStream(new MediaStream([camTrackRef.current, ...localStreamRef.current!.getAudioTracks()]))
      }
      return
    }
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
      const screenTrack = screenStream.getVideoTracks()[0]
      screenTrackRef.current = screenTrack
      setSharing(true)
      setScreenStreams((prev) => ({ ...prev, me: screenStream }))
      socketRef.current?.emit('wp:screen', { roomId, sharing: true })

      for (const { peer } of peersRef.current) {
        const pc: RTCPeerConnection = peer._pc
        if (!pc) continue
        const videoSender = pc.getSenders().find((s) => s.track?.kind === 'video')
        if (videoSender) {
          await videoSender.replaceTrack(screenTrack)
        } else {
          pc.addTrack(screenTrack, screenStream)
        }
      }

      screenTrack.onended = () => {
        screenTrackRef.current = null
        setSharing(false)
        setScreenStreams((prev) => {
          const next = { ...prev }
          delete next.me
          return next
        })
        socketRef.current?.emit('wp:screen', { roomId, sharing: false })
        if (camTrackRef.current) {
          for (const { peer } of peersRef.current) {
            const sender = peer._pc?.getSenders().find((s: RTCRtpSender) => s.track?.kind === 'video')
            if (sender) sender.replaceTrack(camTrackRef.current)
          }
        }
      }
    } catch {
      // User cancelled the picker — no-op.
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    const roomId = roomRef.current
    if (!text || !roomId || !socket) return
    const optimistic = { id: `me-${Date.now()}`, name: 'You', text, mine: true }
    setChat((prev) => [...prev.slice(-100), optimistic])
    setInput('')
    socket.emit('wp:message', { roomId, text, name: 'You' })
    // Persist through REST so the chat survives reloads.
    fetch('/api/watchparty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'message', roomId, text }),
    }).then(() => mutate())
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
    const created = await res.json()
    if (created.room) {
      setActiveRoomId(created.room.id)
      setNewRoomName('')
      await mutate()
    }
  }

  function copyShare(kind: 'link' | 'code') {
    const roomId = roomRef.current
    if (!roomId) return
    const url = `${window.location.origin}/watchparty?room=${roomId}`
    navigator.clipboard.writeText(kind === 'link' ? url : String(roomId)).catch(() => {})
    setCopied(kind)
    setTimeout(() => setCopied(null), 2000)
  }

  function react(key: string) {
    const id = Date.now() + Math.random()
    setFloating((f) => [...f, { id, key, left: 20 + Math.random() * 60, mine: true }])
    setTimeout(() => setFloating((f) => f.filter((r) => r.id !== id)), 2500)
    if (roomRef.current) socketRef.current?.emit('wp:reaction', { roomId: roomRef.current, key })
  }

  const remoteEntries = Object.entries(remoteStreams)
  const screenEntries = Object.entries(screenStreams)

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Room list + participants */}
      <aside className="space-y-3 lg:col-span-1">
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Watch party rooms
            </h2>
            <span
              className={`flex items-center gap-1.5 text-[11px] ${connected ? 'text-chart-2' : 'text-muted-foreground'}`}
            >
              <span className={`h-2 w-2 rounded-full ${connected ? 'animate-pulse bg-chart-2' : 'bg-muted-foreground'}`} />
              {connected ? 'Live' : 'Connecting…'}
            </span>
          </div>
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
            In this room ({roomUsers.length + 1})
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center justify-between">
              <span className="font-semibold text-primary">You</span>
              <span className="text-[11px] text-muted-foreground">{inCall ? 'on call' : 'watching'}</span>
            </li>
            {roomUsers.map((u) => (
              <li key={u.id} className="flex items-center justify-between text-muted-foreground">
                <span>{u.name}</span>
                <span className="text-[11px]">{remoteStreams[u.id] ? 'on call' : 'watching'}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* Stage + chat */}
      <div className="space-y-5 lg:col-span-2">
<<<<<<< HEAD
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">{room?.name ?? 'Watch party'}</h2>
              <p className="text-xs text-muted-foreground">
                India vs Australia · WebRTC voice, video and screen share
                {room ? (
                  <span className="ml-2 font-mono text-primary">#{room.id}</span>
=======
        <section className="relative overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight">{room?.name ?? 'Watch party'}</h2>
              <p className="text-xs text-primary-foreground/70">
                India vs Australia · WebRTC voice, video and screen share
                {room ? (
                  <span className="ml-2 font-mono text-primary-foreground">#{room.id}</span>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
                ) : null}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => copyShare('link')}
<<<<<<< HEAD
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground transition hover:border-primary/40"
              >
                <span>{copied === 'link' ? 'Copied!' : 'Copy link'}</span>
              </button>
              <button
                onClick={() => copyShare('code')}
                className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                <span>{copied === 'code' ? 'Copied!' : 'Copy code'}</span>
=======
                className="rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-2 text-sm font-semibold transition hover:bg-primary-foreground/20"
              >
                <span>{copied === 'link' ? 'Copied!' : 'Copy invite link'}</span>
              </button>
              <button
                onClick={() => copyShare('code')}
                className="rounded-xl bg-primary-foreground px-3 py-2 text-sm font-bold text-primary transition hover:opacity-90"
              >
                <span>{copied === 'code' ? 'Copied!' : 'Invite friends'}</span>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
              </button>
            </div>
            {inCall ? (
              <button
                onClick={leaveCall}
<<<<<<< HEAD
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/20"
              >
                <PhoneOff className="h-4 w-4" />
                <span className="ml-1.5">Leave call</span>
=======
                className="rounded-xl bg-destructive px-3 py-2 text-sm font-bold text-white transition hover:opacity-90"
              >
                <PhoneOff className="h-4 w-4" />
                <span className="ml-1.5">Leave room</span>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
              </button>
            ) : (
              <button
                onClick={joinCall}
<<<<<<< HEAD
                className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
=======
                className="rounded-xl bg-primary-foreground px-3 py-2 text-sm font-bold text-primary transition hover:opacity-90"
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
              >
                <Phone className="h-4 w-4" />
                <span className="ml-1.5">Join call</span>
              </button>
            )}
          </div>

          {/* Video grid */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
<<<<<<< HEAD
            <div className="relative aspect-video overflow-hidden rounded-xl border border-primary/40 bg-primary/5">
=======
            <div className="relative aspect-video overflow-hidden rounded-xl border border-primary-foreground/25 bg-primary-foreground/10">
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
              {localStream && camOn && !sharing ? (
                <video ref={localVideoRef} autoPlay playsInline muted className="h-full w-full scale-x-[-1] object-cover" />
              ) : localStream && sharing ? (
                <RemoteVideo stream={screenStreams.me ?? null} />
              ) : (
<<<<<<< HEAD
                <div className="flex h-full items-center justify-center font-mono text-2xl font-semibold text-primary">
                  YOU
                </div>
              )}
              <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-background/80 px-2 py-0.5 text-[11px]">
                {micOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3 text-destructive" />}
                {camOn ? <Camera className="h-3 w-3" /> : <CameraOff className="h-3 w-3 text-muted-foreground" />}
              </span>
            </div>
            {remoteEntries.map(([id, stream]) => (
              <div key={id} className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
                <RemoteVideo stream={stream} />
                <span className="absolute bottom-2 left-2 rounded-full bg-background/80 px-2 py-0.5 text-[11px] text-muted-foreground">
=======
                <div className="flex h-full items-center justify-center font-mono text-2xl font-semibold text-primary-foreground/80">
                  YOU
                </div>
              )}
              <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-primary/80 px-2 py-0.5 text-[11px] text-primary-foreground">
                {micOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3 text-red-300" />}
                {camOn ? <Camera className="h-3 w-3" /> : <CameraOff className="h-3 w-3 text-primary-foreground/60" />}
              </span>
            </div>
            {remoteEntries.map(([id, stream]) => (
              <div key={id} className="relative aspect-video overflow-hidden rounded-xl border border-primary-foreground/25 bg-primary-foreground/10">
                <RemoteVideo stream={stream} />
                <span className="absolute bottom-2 left-2 rounded-full bg-primary/80 px-2 py-0.5 text-[11px] text-primary-foreground">
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
                  {roomUsers.find((u) => u.id === id)?.name ?? 'Guest'}
                </span>
              </div>
            ))}
            {screenEntries
              .filter(([id]) => id !== 'me')
              .map(([id, stream]) => (
                <div
                  key={`screen-${id}`}
                  className="relative aspect-video overflow-hidden rounded-xl border border-chart-2/50 bg-background md:col-span-2"
                >
                  <RemoteVideo stream={stream} />
                  <span className="absolute bottom-2 left-2 rounded-full bg-background/80 px-2 py-0.5 text-[11px] text-chart-2">
                    {roomUsers.find((u) => u.id === id)?.name ?? 'Guest'} · screen
                  </span>
                </div>
              ))}
          </div>

          {/* Controls + reactions */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={toggleMic}
              disabled={!inCall}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${
                micOn
<<<<<<< HEAD
                  ? 'border-border bg-background text-foreground'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
=======
                  ? 'border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20'
                  : 'border-destructive/40 bg-destructive/20 text-red-200'
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
              }`}
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              <span className="ml-1.5">{micOn ? 'Mute' : 'Unmute'}</span>
            </button>
            <button
              onClick={toggleCam}
              disabled={!inCall}
<<<<<<< HEAD
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${
                camOn ? 'border-border bg-background text-foreground' : 'border-border bg-background text-muted-foreground'
              }`}
            >
              {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
              <span className="ml-1.5">{camOn ? 'Stop video' : 'Start video'}</span>
=======
              className="rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-foreground/20 disabled:opacity-40"
            >
              {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
              <span className="ml-1.5">{camOn ? 'Stop camera' : 'Start camera'}</span>
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
            </button>
            <button
              onClick={toggleShare}
              disabled={!inCall}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${
<<<<<<< HEAD
                sharing ? 'border-chart-2/50 bg-chart-2/10 text-chart-2' : 'border-border bg-background text-foreground'
=======
                sharing
                  ? 'border-lime-300/60 bg-lime-300/20 text-lime-200'
                  : 'border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20'
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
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
<<<<<<< HEAD
                  className="rounded-xl border border-border bg-background p-2 text-muted-foreground transition hover:border-primary/40 hover:text-primary"
=======
                  className="rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 p-2 text-primary-foreground/80 transition hover:bg-primary-foreground/20 hover:text-primary-foreground"
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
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
<<<<<<< HEAD
                  className={`absolute bottom-16 animate-bounce ${r.mine ? 'text-primary' : 'text-chart-2'}`}
=======
                  className={`absolute bottom-16 animate-bounce ${r.mine ? 'text-lime-300' : 'text-amber-300'}`}
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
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
            {chat.map((m) => (
              <div key={m.id} className="text-sm">
                <span className={`font-semibold ${m.mine ? 'text-primary' : 'text-foreground'}`}>{m.name}</span>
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
              disabled={!input.trim()}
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

