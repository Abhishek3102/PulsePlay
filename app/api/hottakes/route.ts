import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hotTakeLikes, hotTakes } from '@/lib/db/schema'
import { and, asc, eq } from 'drizzle-orm'
import { ensureDemoMatch } from '@/lib/engine'

export const DEMO_USER = 'demo-fan'

async function listTakes(matchId: number) {
  const takes = await db
    .select()
    .from(hotTakes)
    .where(eq(hotTakes.matchId, matchId))
    .orderBy(asc(hotTakes.id))
  const myLikes = await db
    .select({ takeId: hotTakeLikes.takeId })
    .from(hotTakeLikes)
    .where(eq(hotTakeLikes.userId, DEMO_USER))
  const liked = new Set(myLikes.map((l) => l.takeId))
  return takes.map((t) => ({
    id: t.id,
    matchId: t.matchId,
    userId: t.userId,
    name: t.name,
    text: t.text,
    likes: t.likes,
    verdict: t.verdict,
    verdictText: t.verdictText,
    likedByMe: liked.has(t.id),
    createdAt: t.createdAt,
  }))
}

export async function GET() {
  const matchId = await ensureDemoMatch()
  return NextResponse.json({ takes: await listTakes(matchId) })
}

export async function POST(req: Request) {
  const matchId = await ensureDemoMatch()
  const body = (await req.json()) as { text?: string }
  const text = (body.text ?? '').trim().slice(0, 280)
  if (!text) {
    return NextResponse.json({ error: 'text is required' }, { status: 400 })
  }
  await db.insert(hotTakes).values({
    matchId,
    userId: DEMO_USER,
    name: 'You',
    text,
  })
  return NextResponse.json({ takes: await listTakes(matchId) })
}

export async function PUT(req: Request) {
  const body = (await req.json()) as { takeId?: number }
  if (!body.takeId) {
    return NextResponse.json({ error: 'takeId is required' }, { status: 400 })
  }
  const [take] = await db.select().from(hotTakes).where(eq(hotTakes.id, body.takeId))
  if (!take) {
    return NextResponse.json({ error: 'Take not found' }, { status: 404 })
  }
  const existing = await db
    .select()
    .from(hotTakeLikes)
    .where(and(eq(hotTakeLikes.takeId, take.id), eq(hotTakeLikes.userId, DEMO_USER)))
  if (existing.length > 0) {
    // Toggle off
    await db
      .delete(hotTakeLikes)
      .where(and(eq(hotTakeLikes.takeId, take.id), eq(hotTakeLikes.userId, DEMO_USER)))
    await db
      .update(hotTakes)
      .set({ likes: Math.max(take.likes - 1, 0) })
      .where(eq(hotTakes.id, take.id))
  } else {
    await db.insert(hotTakeLikes).values({ takeId: take.id, userId: DEMO_USER })
    await db.update(hotTakes).set({ likes: take.likes + 1 }).where(eq(hotTakes.id, take.id))
  }
  return NextResponse.json({ takes: await listTakes(take.matchId) })
}
