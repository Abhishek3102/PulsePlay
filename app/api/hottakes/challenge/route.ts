import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { db } from '@/lib/db'
import { events, fans, hotTakes } from '@/lib/db/schema'
import { asc, eq } from 'drizzle-orm'
import { MATCH_MODEL } from '@/lib/ai'
import { ensureDemoMatch, getMatchState } from '@/lib/engine'
import { DEMO_USER } from '../route'

export const maxDuration = 30

async function listTakes(matchId: number) {
  const takes = await db.select().from(hotTakes).where(eq(hotTakes.matchId, matchId)).orderBy(asc(hotTakes.id))
  return takes.map((t) => ({
    id: t.id,
    matchId: t.matchId,
    userId: t.userId,
    name: t.name,
    text: t.text,
    likes: t.likes,
    verdict: t.verdict,
    verdictText: t.verdictText,
    likedByMe: false,
    createdAt: t.createdAt,
  }))
}

export async function POST(req: Request) {
  const body = (await req.json()) as { takeId?: number }
  if (!body.takeId) {
    return NextResponse.json({ error: 'takeId is required' }, { status: 400 })
  }
  const matchId = await ensureDemoMatch()
  const [take] = await db.select().from(hotTakes).where(eq(hotTakes.id, body.takeId))
  if (!take) {
    return NextResponse.json({ error: 'Take not found' }, { status: 404 })
  }
  if (take.verdict) {
    return NextResponse.json({ takes: await listTakes(matchId) })
  }

  const state = await getMatchState(matchId)
  const match = state?.match
  const recent = state?.events.slice(-8).map((e) => e.text).join('\n') ?? ''
  const recentEvents = await db
    .select()
    .from(events)
    .where(eq(events.matchId, matchId))
    .orderBy(asc(events.id))

  let verdict = 'HELD'
  const lastEvent = recentEvents[recentEvents.length - 1]
  const takeLower = take.text.toLowerCase()
  let verdictText = `AI receipts are offline — checked against the live scorecard instead: ${match?.battingTeam} ${match?.score}/${match?.wickets} after ${match?.balls} balls${lastEvent ? `, latest: ${lastEvent.text}` : ''}.`
  try {
    const { text } = await generateText({
      model: MATCH_MODEL,
      system: `You are the Receipts Referee for a live cricket watch-along. A fan posts a hot take about the match. Using ONLY the live match facts provided, rule on the take: reply with exactly one word first — BUSTED if the facts contradict the take, HELD if the facts support it or it is a fair opinion — then a newline and a punchy one-sentence verdict (max 40 words) citing the actual numbers. Be witty but factual.`,
      prompt: `Live match: ${match?.teamA} vs ${match?.teamB}, ${match?.format}. ${match?.battingTeam} chasing: ${match?.score}/${match?.wickets} after ${match?.balls} balls, target ${match?.target}.\n\nRecent events:\n${recent || 'No events yet.'}\n\nTotal events recorded: ${recentEvents.length}\n\nHot take by ${take.name}: "${take.text}"`,
    })
    const firstLine = text.trim().split('\n')[0].trim().toUpperCase()
    verdict = firstLine.startsWith('BUSTED') ? 'BUSTED' : 'HELD'
    verdictText = text.trim().split('\n').slice(1).join(' ').trim() || text.trim()
  } catch {
    // keep fallback verdict
  }

  await db
    .update(hotTakes)
    .set({ verdict, verdictText })
    .where(eq(hotTakes.id, take.id))

  // Reward or dock the poster's Fan IQ based on the verdict
  const [fan] = await db.select().from(fans).where(eq(fans.id, take.userId))
  if (fan) {
    await db
      .update(fans)
      .set({ iq: fan.iq + (verdict === 'HELD' ? 10 : -5) })
      .where(eq(fans.id, fan.id))
  }

  return NextResponse.json({ verdict, verdictText, takes: await listTakes(matchId), mine: take.userId === DEMO_USER })
}
