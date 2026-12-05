import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { SocketProvider } from '@/components/socket-provider'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'PulsePlay — AI Live Sports Companion',
  description:
    'A real-time, AI-powered second-screen experience: live match brain, tactical predictions, fan rooms, and rule explanations.',
}

export const viewport: Viewport = {
<<<<<<< HEAD
  colorScheme: 'dark',
  themeColor: '#10182a',
=======
  colorScheme: 'light',
  themeColor: '#f2f0e8',
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} bg-background`}>
      <body className="antialiased font-sans">
        <SocketProvider>
          {children}
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </SocketProvider>
      </body>
    </html>
  )
}

