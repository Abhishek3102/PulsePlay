// Standalone Socket.IO server for hosting the watch-party realtime layer
// separately from Vercel (e.g. Railway, Render, Fly.io). Vercel serverless
// functions cannot hold WebSockets open, so this server runs elsewhere and
// the Next.js app connects to it via NEXT_PUBLIC_SOCKET_URL.
import { Server } from 'socket.io'
import { createServer } from 'node:http'
import { setupPulsePlaySocket } from './socket.mjs'

const port = Number(process.env.PORT) || 4000

// Allow only your deployed app origins; comma-separated list.
const allowed = (process.env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim())

const httpServer = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('PulsePlay realtime server')
})

const io = new Server(httpServer, {
  cors: { origin: allowed, credentials: true },
})

setupPulsePlaySocket(io)

httpServer.listen(port, () => {
  console.log(`> PulsePlay realtime server on :${port}`)
})
