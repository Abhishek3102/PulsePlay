import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { fanMessages } from '@/lib/db/schema'
import { asc, eq } from 'drizzle-orm'
import { ensureDemoMatch } from '@/lib/engine'

export const DEMO_USER = 'demo-fan'

export async function GET() {
  const matchId = await ensureDemoMatch()
  const messages = await db
    .select()
    .from(fanMessages)
    .where(eq(fanMessages.matchId, matchId))
    .orderBy(asc(fanMessages.id))
  return NextResponse.json({ messages })
}

export async function POST(req: Request) {
  const matchId = await ensureDemoMatch()
  const body = (await req.json()) as { text?: string }
  const text = (body.text ?? '').trim().slice(0, 500)
  if (!text) return NextResponse.json({ error: 'Message text is required' }, { status: 400 })
  const [created] = await db
    .insert(fanMessages)
    .values({ matchId, userId: DEMO_USER, name: 'You', text })
    .returning()
  return NextResponse.json(created)
}
