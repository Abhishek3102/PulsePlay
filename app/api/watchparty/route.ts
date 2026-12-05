import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { roomMessages, watchRooms } from '@/lib/db/schema'
import { asc, eq } from 'drizzle-orm'
import { ensureDemoMatch } from '@/lib/engine'

export const DEMO_USER = 'demo-fan'

async function ensureDefaultRoom(matchId: number) {
  const existing = await db.select().from(watchRooms).where(eq(watchRooms.matchId, matchId)).limit(1)
  if (existing.length > 0) return existing[0]
  const [created] = await db
    .insert(watchRooms)
    .values({ matchId, name: 'Match Day Crew', host: 'demo-fan' })
    .returning()
  await db.insert(roomMessages).values([
    { roomId: created.id, userId: 'bot-1', name: 'CoverDriver_99', text: 'Anyone else nervous about the death overs?' },
    { roomId: created.id, userId: 'bot-2', name: 'YorkerYash', text: 'Need a big over here. Locking my Tactical call now.' },
  ])
  return created
}

export async function GET(req: Request) {
  const matchId = await ensureDemoMatch()
  const url = new URL(req.url)
  const roomIdParam = url.searchParams.get('roomId')
  const rooms = await db.select().from(watchRooms).where(eq(watchRooms.matchId, matchId)).orderBy(asc(watchRooms.id))
  const room = rooms.find((r) => r.id === Number(roomIdParam)) ?? rooms[0] ?? (await ensureDefaultRoom(matchId))
  const messages = await db
    .select()
    .from(roomMessages)
    .where(eq(roomMessages.roomId, room.id))
    .orderBy(asc(roomMessages.id))
  return NextResponse.json({ rooms, room, messages })
}

export async function POST(req: Request) {
  const matchId = await ensureDemoMatch()
  const body = (await req.json()) as { type?: 'message' | 'create-room'; roomId?: number; text?: string; name?: string }

  if (body.type === 'create-room') {
    const name = (body.name ?? '').trim().slice(0, 60) || 'New watch party'
    const [created] = await db
      .insert(watchRooms)
      .values({ matchId, name, host: DEMO_USER })
      .returning()
    return NextResponse.json({ room: created })
  }

  const roomId = body.roomId
  const text = (body.text ?? '').trim().slice(0, 500)
  if (!roomId || !text) {
    return NextResponse.json({ error: 'roomId and text are required' }, { status: 400 })
  }
  const [created] = await db
    .insert(roomMessages)
    .values({ roomId, userId: DEMO_USER, name: 'You', text })
    .returning()
  return NextResponse.json(created)
}
