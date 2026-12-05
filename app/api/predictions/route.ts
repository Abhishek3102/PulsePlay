import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { predictions } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { tickMatch } from '@/lib/engine'

export const DEMO_USER = 'demo-fan'

export async function POST(req: Request) {
  const body = (await req.json()) as { predictionId?: number; choice?: string }
  if (!body.predictionId || !body.choice) {
    return NextResponse.json({ error: 'predictionId and choice are required' }, { status: 400 })
  }
  const [systemPrediction] = await db
    .select()
    .from(predictions)
    .where(and(eq(predictions.id, body.predictionId), eq(predictions.userId, 'system')))
  if (!systemPrediction) {
    return NextResponse.json({ error: 'Prediction opportunity not found' }, { status: 404 })
  }
  const options = systemPrediction.options as string[]
  if (!options.includes(body.choice)) {
    return NextResponse.json({ error: 'Invalid choice' }, { status: 400 })
  }
  // One locked call per fan per opportunity
  const existing = await db
    .select({ id: predictions.id })
    .from(predictions)
    .where(
      and(
        eq(predictions.matchId, systemPrediction.matchId),
        eq(predictions.userId, DEMO_USER),
        eq(predictions.resolveAfterBall, systemPrediction.resolveAfterBall),
      ),
    )
    .limit(1)
  if (existing.length > 0) {
    return NextResponse.json({ error: 'Prediction already locked for this over' }, { status: 409 })
  }
  await tickMatch(systemPrediction.matchId)
  const [created] = await db
    .insert(predictions)
    .values({
      matchId: systemPrediction.matchId,
      userId: DEMO_USER,
      question: systemPrediction.question,
      options: systemPrediction.options,
      chosen: body.choice,
      resolveAfterBall: systemPrediction.resolveAfterBall,
      resolveRule: systemPrediction.resolveRule,
    })
    .returning()
  return NextResponse.json(created)
}
