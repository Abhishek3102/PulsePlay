// Socket.IO signaling for PulsePlay watch parties.
// Ports the reference "Socio Cinema" architecture: room presence, live chat,
// reactions, and simple-peer WebRTC relay (voice/video/screen share).

export function setupPulsePlaySocket(io) {
  io.on('connection', (socket) => {
    let wpRoom = null
    let displayName = 'Guest'

    // --- Watch party presence ---
    socket.on('wp:join', ({ roomId, name }) => {
      wpRoom = `wp:${roomId}`
      displayName = (name || 'Guest').slice(0, 40)
      socket.join(wpRoom)
      const users = [...io.sockets.adapter.rooms.get(wpRoom) ?? []]
        .filter((id) => id !== socket.id)
        .map((id) => ({ id, name: io.sockets.sockets.get(id)?.data?.name ?? 'Guest' }))
      socket.data.name = displayName
      socket.emit('wp:room-users', { users })
      socket.to(wpRoom).emit('wp:user-joined', { id: socket.id, name: displayName })
    })

    socket.on('wp:leave', () => {
      if (wpRoom) {
        socket.to(wpRoom).emit('wp:user-left', { id: socket.id })
        socket.leave(wpRoom)
        socket.leave(`voice:${wpRoom}`)
        wpRoom = null
      }
    })

    // --- Live chat (realtime relay; sender persists via REST) ---
    socket.on('wp:message', ({ roomId, text, name }) => {
      if (!roomId || !text) return
      io.to(`wp:${roomId}`).emit('wp:message', {
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        userId: socket.id,
        name: (name || 'Guest').slice(0, 40),
        text: String(text).slice(0, 500),
        createdAt: new Date().toISOString(),
      })
    })

    // --- Reactions ---
    socket.on('wp:reaction', ({ roomId, key }) => {
      if (!roomId || !key) return
      socket.to(`wp:${roomId}`).emit('wp:reaction', { key, from: socket.id })
    })

    // --- Screen share state ---
    socket.on('wp:screen', ({ roomId, sharing }) => {
      if (!roomId) return
      socket.to(`wp:${roomId}`).emit('wp:screen', { id: socket.id, sharing: Boolean(sharing) })
    })

    // --- simple-peer WebRTC relay (voice / video / screen share) ---
    socket.on('voice:join', ({ roomId }) => {
      if (!roomId) return
      socket.join(`voice:wp:${roomId}`)
      socket.to(`voice:wp:${roomId}`).emit('voice:user-connected', { userId: socket.id })
    })

    socket.on('voice:leave', ({ roomId }) => {
      if (!roomId) return
      socket.leave(`voice:wp:${roomId}`)
      socket.to(`voice:wp:${roomId}`).emit('voice:user-left', { userId: socket.id })
    })

    socket.on('voice:offer', ({ to, offer }) => {
      io.to(to).emit('voice:offer', { from: socket.id, offer })
    })

    socket.on('voice:answer', ({ to, answer }) => {
      io.to(to).emit('voice:answer', { from: socket.id, answer })
    })

    socket.on('voice:ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('voice:ice-candidate', { from: socket.id, candidate })
    })

    socket.on('disconnect', () => {
      if (wpRoom) {
        io.to(wpRoom).emit('wp:user-left', { id: socket.id })
        io.to(wpRoom).emit('voice:user-left', { userId: socket.id })
      }
    })
  })
}
