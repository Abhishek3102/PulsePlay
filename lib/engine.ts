import { db } from '@/lib/db'
import { events, matches, moments, predictions, fans } from '@/lib/db/schema'
import { and, asc, eq, lte } from 'drizzle-orm'
import {
  BALL_INTERVAL_MS,
  TOTAL_BALLS,
  buildMoment,
  buildPredictionOpportunity,
  phaseForBall,
  resolvePrediction,
  simulateBall,
} from '@/lib/simulator'

const MAX_BALLS_PER_TICK = 40

// Advances the simulated match to "now" based on elapsed wall-clock time.
// Stateless: any request can trigger it, so no background worker is needed.
export async function tickMatch(matchId: number) {
  const [match] = await db.select().from(matches).where(eq(matches.id, matchId))
  if (!match || match.status !== 'live') return

  const elapsed = Date.now() - new Date(match.lastTickAt).getTime()
  let ballsDue = Math.floor(elapsed / BALL_INTERVAL_MS)
  if (ballsDue <= 0) return
  ballsDue = Math.min(ballsDue, MAX_BALLS_PER_TICK)

  let { score, wickets, balls } = match
  const target = match.target

  for (let i = 0; i < ballsDue; i++) {
    if (balls >= TOTAL_BALLS || wickets >= 10) {
      await db
        .update(matches)
        .set({ status: 'completed', lastTickAt: new Date() })
        .where(eq(matches.id, matchId))
      return
    }
    if (target != null && score >= target) {
      await db
        .update(matches)
        .set({ status: 'completed', lastTickAt: new Date() })
        .where(eq(matches.id, matchId))
      return
    }

    const phase = phaseForBall(balls)
    const outcome = simulateBall(phase)
    const over = Math.floor(balls / 6)
    const ballInOver = (balls % 6) + 1

    const stateBefore: Parameters<typeof buildMoment>[0] = {
      id: match.id,
      teamA: match.teamA,
      teamB: match.teamB,
      battingTeam: match.battingTeam,
      score,
      wickets,
      balls,
      target,
      status: match.status,
    }

    let text: string
    if (outcome.wicket) {
      wickets += 1
      text = `WICKET! ${match.battingTeam} lose their ${wickets}${ordinal(wickets)} wicket at ${score} (${overs(balls)} ov).`
    } else if (outcome.runs === 6) {
      score += 6
      text = `SIX! ${match.battingTeam} move to ${score}/${wickets} (${overs(balls)} ov).`
    } else if (outcome.runs === 4) {
      score += 4
      text = `FOUR! ${match.battingTeam} move to ${score}/${wickets} (${overs(balls)} ov).`
    } else if (outcome.runs > 0) {
      score += outcome.runs
      text = `${outcome.runs} run${outcome.runs > 1 ? 's' : ''}. ${match.battingTeam} ${score}/${wickets} (${overs(balls)} ov).`
    } else {
      text = `Dot ball. ${match.battingTeam} ${score}/${wickets} (${overs(balls)} ov).`
    }
    balls += 1

    const [inserted] = await db
      .insert(events)
      .values({
        matchId,
        over,
        ballInOver,
        type: outcome.wicket ? 'wicket' : outcome.runs === 6 ? 'six' : outcome.runs === 4 ? 'four' : outcome.runs > 0 ? 'run' : 'dot',
        text,
        meta: { runs: outcome.runs, wicket: outcome.wicket },
      })
      .returning({ id: events.id })

    const moment = buildMoment(stateBefore, outcome, over)
    if (moment) {
      await db.insert(moments).values({
        matchId,
        eventId: inserted.id,
        impact: moment.impact,
        title: moment.title,
        body: moment.body,
      })
    }

    // Resolve due predictions at over boundaries
    if (balls % 6 === 0) {
      await resolveDuePredictions(matchId, balls / 6)
    }
  }

  await db
    .update(matches)
    .set({ score, wickets, balls, lastTickAt: new Date() })
    .where(eq(matches.id, matchId))

  // Offer a new Tactical Arena opportunity at each over boundary
  if (balls % 6 === 0 && balls < TOTAL_BALLS && wickets < 10 && !(target != null && score >= target)) {
    const opp = buildPredictionOpportunity({
      id: match.id,
      teamA: match.teamA,
      teamB: match.teamB,
      battingTeam: match.battingTeam,
      score,
      wickets,
      balls,
      target,
      status: 'live',
    })
    if (opp) {
      const existing = await db
        .select({ id: predictions.id })
        .from(predictions)
        .where(and(eq(predictions.matchId, matchId), eq(predictions.resolveAfterBall, opp.resolveAfterBall)))
        .limit(1)
      if (existing.length === 0) {
        await db.insert(predictions).values({
          matchId,
          userId: 'system',
          question: opp.question,
          options: opp.options,
          chosen: 'system',
          resolveAfterBall: opp.resolveAfterBall,
          resolveRule: opp.resolveRule,
        })
      }
    }
  }
}

async function resolveDuePredictions(matchId: number, completedOver: number) {
  const due = await db
    .select()
    .from(predictions)
    .where(
      and(
        eq(predictions.matchId, matchId),
        eq(predictions.status, 'open'),
        lte(predictions.resolveAfterBall, completedOver * 6),
      ),
    )
  for (const p of due) {
    const rule = p.resolveRule as { type: string; over: number; threshold: number; direction: string }
    if (!rule) continue
    const overEvents = await db
      .select()
      .from(events)
      .where(and(eq(events.matchId, matchId), eq(events.over, rule.over - 1)))
    const overRuns = overEvents.reduce((sum, e) => sum + ((e.meta as { runs?: number })?.runs ?? 0), 0)
    const overWickets = overEvents.filter((e) => e.type === 'wicket').length
    const options = p.options as string[]
    const result = resolvePrediction(rule, overRuns, overWickets, options)
    const won = result === p.chosen
    await db
      .update(predictions)
      .set({ status: 'resolved', resolved: result, points: won ? 25 : 0 })
      .where(eq(predictions.id, p.id))
    if (p.userId === 'system') continue
    const [fan] = await db.select().from(fans).where(eq(fans.id, p.userId))
    if (fan) {
      const streak = won ? fan.streak + 1 : 0
      const earned = won ? 25 + streak * 5 : 0
      await db
        .update(fans)
        .set({
          iq: fan.iq + (won ? earned : -5),
          streak,
          correct: fan.correct + (won ? 1 : 0),
          total: fan.total + 1,
        })
        .where(eq(fans.id, fan.id))
      await db.update(predictions).set({ points: earned }).where(eq(predictions.id, p.id))
    }
  }
}

function overs(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`
}

function ordinal(n: number) {
  if (n === 1) return '1st'
  if (n === 2) return '2nd'
  if (n === 3) return '3rd'
  return `${n}th`
}

export async function getMatchState(matchId: number) {
  await tickMatch(matchId)
  const [match] = await db.select().from(matches).where(eq(matches.id, matchId))
  if (!match) return null
  const recentEvents = await db
    .select()
    .from(events)
    .where(eq(events.matchId, matchId))
    .orderBy(asc(events.id))
  const recentMoments = await db
    .select()
    .from(moments)
    .where(eq(moments.matchId, matchId))
    .orderBy(asc(moments.id))
  const openPredictions = await db
    .select()
    .from(predictions)
    .where(and(eq(predictions.matchId, matchId), eq(predictions.status, 'open')))
  const resolvedPredictions = await db
    .select()
    .from(predictions)
    .where(and(eq(predictions.matchId, matchId), eq(predictions.status, 'resolved')))
  const leaderboard = await db.select().from(fans)
<<<<<<< HEAD
  return { match, events: recentEvents, moments: recentMoments, openPredictions, resolvedPredictions, leaderboard }
=======

  // Community vote distribution for each open system opportunity
  const voteCounts: Record<number, Record<string, number>> = {}
  for (const opp of openPredictions.filter((p) => p.userId === 'system')) {
    const votes = await db
      .select({ chosen: predictions.chosen })
      .from(predictions)
      .where(
        and(
          eq(predictions.matchId, matchId),
          eq(predictions.resolveAfterBall, opp.resolveAfterBall),
        ),
      )
    const counts: Record<string, number> = {}
    for (const v of votes) counts[v.chosen] = (counts[v.chosen] ?? 0) + 1
    voteCounts[opp.id] = counts
  }

  return {
    match,
    events: recentEvents,
    moments: recentMoments,
    openPredictions,
    resolvedPredictions,
    leaderboard,
    voteCounts,
  }
>>>>>>> 366c9be9d3004fab858d020f04bed7aa471d4eff
}

export async function ensureDemoMatch() {
  const existing = await db.select().from(matches).limit(1)
  if (existing.length > 0) return existing[0].id
  const [created] = await db
    .insert(matches)
    .values({
      teamA: 'India',
      teamB: 'Australia',
      format: 'T20 · 2nd innings',
      battingTeam: 'India',
      score: 42,
      wickets: 1,
      balls: 30,
      target: 186,
      lastTickAt: new Date(),
    })
    .returning({ id: matches.id })
  await db.insert(fans).values([
    { id: 'demo-fan', name: 'You', iq: 1000 },
    { id: 'bot-1', name: 'CoverDriver_99', iq: 1420, streak: 3, correct: 18, total: 24 },
    { id: 'bot-2', name: 'YorkerYash', iq: 1310, streak: 1, correct: 15, total: 22 },
    { id: 'bot-3', name: 'MidwicketMaven', iq: 1185, streak: 0, correct: 12, total: 20 },
    { id: 'bot-4', name: 'GullyGeek', iq: 1090, streak: 2, correct: 10, total: 19 },
  ])
  await db.insert(events).values({
    matchId: created.id,
    over: 4,
    ballInOver: 6,
    type: 'four',
    text: 'FOUR! India move to 42/1 (5.0 ov).',
    meta: { runs: 4, wicket: false },
  })
  await db.insert(moments).values({
    matchId: created.id,
    impact: 'medium',
    title: 'Powerplay assessment',
    body: 'India finish the powerplay at 42/1 chasing 186. The required rate is manageable, but Australia have two overs of their strike bowler left. The next two overs decide whether this chase stays calm or turns into a scramble.',
  })
  return created.id
}

