import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { duels, events, fans } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { ensureDemoMatch, getMatchState } from '@/lib/engine'
import type { DuelRow } from '@/lib/types'

export const DEMO_USER = 'demo-fan'

export const DUEL_OPTIONS = ['Dot ball', '1-3 runs', 'Four', 'Six', 'Wicket'] as const

type Category = (typeof DUEL_OPTIONS)[number]

function categorize(type: string, meta: { runs?: number; wicket?: boolean } | null): Category {
  if (meta?.wicket || type === 'wicket') return 'Wicket'
  if (type === 'six') return 'Six'
  if (type === 'four') return 'Four'
  if (type === 'run') return '1-3 runs'
  return 'Dot ball'
}

function toDuelRow(d: typeof duels.$inferSelect): DuelRow {
  return {
    id: d.id,
    matchId: d.matchId,
    userId: d.userId,
    startBall: d.startBall,
    picks: (d.picks as string[]) ?? [],
    outcomes: (d.outcomes as string[] | null) ?? null,
    score: d.score,
    rivalScore: d.rivalScore,
    rivalPicks: (d.rivalPicks as string[] | null) ?? null,
    status: d.status,
  }
}

// Resolve an open duel once its 3 balls have been simulated.
async function resolveIfDue(matchId: number, duel: typeof duels.$inferSelect) {
  if (duel.status !== 'open') return duel
  const state = await getMatchState(matchId)
  const balls = state?.match.balls ?? 0
  if (balls < duel.startBall + 3) return duel

  const targets = [0, 1, 2].map((i) => {
    const b = duel.startBall + i
    return { over: Math.floor(b / 6), ballInOver: (b % 6) + 1 }
  })
  const actual: Category[] = []
  for (const t of targets) {
    const [ev] = await db
      .select()
      .from(events)
      .where(
        and(
          eq(events.matchId, matchId),
          eq(events.over, t.over),
          eq(events.ballInOver, t.ballInOver),
        ),
      )
      .limit(1)
    actual.push(ev ? categorize(ev.type, ev.meta as { runs?: number; wicket?: boolean }) : 'Dot ball')
  }

  const picks = (duel.picks as string[]) as Category[]
  const score = picks.reduce((sum, p, i) => sum + (p === actual[i] ? 25 : 0), 0)
  // Rival picks were locked in at duel creation — pure instinct baseline to beat.
  const rivalPicks = (duel.rivalPicks as string[] | null) ?? [0, 1, 2].map(() => DUEL_OPTIONS[Math.floor(Math.random() * DUEL_OPTIONS.length)])
  const rivalScore = rivalPicks.reduce((sum, p, i) => sum + ((p as Category) === actual[i] ? 25 : 0), 0)
  const delta = score > rivalScore ? 15 : score === rivalScore ? 5 : -5

  await db
    .update(duels)
    .set({ outcomes: actual, score, rivalScore, status: 'done' })
    .where(eq(duels.id, duel.id))

  const [fan] = await db.select().from(fans).where(eq(fans.id, DEMO_USER))
  if (fan) {
    // XP: 10 per correct call, plus a 25 bonus for taking the duel.
    const xpGain = score / 25 * 10 + (score > rivalScore ? 25 : 0)
    await db
      .update(fans)
      .set({ iq: fan.iq + delta, xp: fan.xp + xpGain })
      .where(eq(fans.id, fan.id))
  }

  const [updated] = await db.select().from(duels).where(eq(duels.id, duel.id))
  return updated
}

export async function GET() {
  const matchId = await ensureDemoMatch()
  const [latest] = await db
    .select()
    .from(duels)
    .where(and(eq(duels.matchId, matchId), eq(duels.userId, DEMO_USER)))
    .orderBy(desc(duels.id))
    .limit(1)
  if (!latest) return NextResponse.json({ duel: null })
  const resolved = await resolveIfDue(matchId, latest)
  return NextResponse.json({ duel: toDuelRow(resolved) })
}

export async function POST(req: Request) {
  const matchId = await ensureDemoMatch()
  const body = (await req.json()) as { picks?: string[] }
  const picks = (body.picks ?? []).filter((p): p is Category =>
    (DUEL_OPTIONS as readonly string[]).includes(p),
  )
  if (picks.length !== 3) {
    return NextResponse.json({ error: 'Exactly 3 picks are required' }, { status: 400 })
  }

  const state = await getMatchState(matchId)
  const balls = state?.match.balls ?? 0
  if (balls + 3 > 120) {
    return NextResponse.json({ error: 'Not enough balls left in the match for a duel' }, { status: 400 })
  }

  // Close any stale open duel before starting a new one.
  await db
    .update(duels)
    .set({ status: 'done' })
    .where(and(eq(duels.matchId, matchId), eq(duels.userId, DEMO_USER), eq(duels.status, 'open')))

  const rivalPicks = [0, 1, 2].map(() => DUEL_OPTIONS[Math.floor(Math.random() * DUEL_OPTIONS.length)])
  const [created] = await db
    .insert(duels)
    .values({ matchId, userId: DEMO_USER, startBall: balls, picks, rivalPicks })
    .returning()
  return NextResponse.json({ duel: toDuelRow(created) })
}

export const dynamic = 'force-dynamic'
