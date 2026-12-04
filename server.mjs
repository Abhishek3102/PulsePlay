import { createServer } from 'node:http'
import next from 'next'
import { Server } from 'socket.io'
import { setupPulsePlaySocket } from './server/socket.mjs'

const dev = process.env.NODE_ENV !== 'production'
const port = Number(process.env.PORT) || 3000

const app = next({ dev })
const handle = app.getRequestHandler()
await app.prepare()

const httpServer = createServer((req, res) => handle(req, res))
const io = new Server(httpServer, {
  cors: { origin: '*', credentials: true },
})

setupPulsePlaySocket(io)

httpServer.listen(port, () => {
  console.log(`> PulsePlay ready on http://localhost:${port}`)
})
