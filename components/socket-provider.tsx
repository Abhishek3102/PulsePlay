'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { io, type Socket } from 'socket.io-client'

const SocketContext = createContext<Socket | null>(null)

export const useSocket = () => useContext(SocketContext)

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    // Local dev: same-origin Socket.IO attached to the custom Next.js server.
    // Production (Vercel): point NEXT_PUBLIC_SOCKET_URL at the separately
    // hosted Socket.IO server (Vercel serverless cannot hold WebSockets open).
    const instance = io(process.env.NEXT_PUBLIC_SOCKET_URL || undefined, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })
    setSocket(instance)
    return () => {
      instance.disconnect()
    }
  }, [])

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
}
