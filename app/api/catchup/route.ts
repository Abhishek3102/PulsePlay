import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { db } from '@/lib/db'
import { events } from '@/lib/db/schema'
import { asc, eq } from 'drizzle-orm'
import { ensureDemoMatch, getMatchState } from '@/lib/engine'
import { MATCH_MODEL } from '@/lib/ai'

export const dynamic = 'force-dynamic'

// On-demand "Story So Far" briefing from the last ~5 overs of ball events.
export async function GET() {
  const matchId = await ensureDemoMatch()
  const state = await getMatchState(matchId)
  if (!state) return NextResponse.json({ error: 'Match not found' }, { status: 404 })

  const recent = await db
    .select()
    .from(events)
    .where(eq(events.matchId, matchId))
    .orderBy(asc(events.id))
  const last30 = recent.slice(-30)

  if (last30.length === 0) {
    return NextResponse.json({ briefing: null })
  }

  const { match } = state
  const log = last30
    .map((e) => `O${e.over}.${e.ballInOver} ${e.type}: ${e.text}`)
    .join('\n')

  try {
    const { text } = await generateText({
      model: MATCH_MODEL,
      prompt: `You are a cricket commentator giving a late joiner a catch-up briefing. Match: ${match.teamA} vs ${match.teamB}, ${match.battingTeam} batting ${match.score}/${match.wickets} after ${match.balls} balls${match.target ? `, chasing ${match.target}` : ''}.

Last 30 balls:
${log}

Reply with EXACTLY three lines, no markdown, no numbering:
TURNING_POINT: the exact ball/over where momentum shifted and why (one sentence)
PRESSURE: who is currently trapped — dot-ball streaks, required rate spike, a batter or bowler under strain (one sentence)
WATCH_NEXT: one tactical cue for the next 12 balls (one sentence)`,
    })

    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    const pick = (prefix: string) =>
      lines.find((l) => l.toUpperCase().startsWith(prefix))?.slice(prefix.length).trim() ?? ''

    const briefing = {
      turningPoint: pick('TURNING_POINT:'),
      pressure: pick('PRESSURE:'),
      watchNext: pick('WATCH_NEXT:'),
    }
    if (!briefing.turningPoint || !briefing.pressure || !briefing.watchNext) {
      return NextResponse.json({ briefing: null })
    }
    return NextResponse.json({ briefing })
  } catch {
    return NextResponse.json({ briefing: null })
  }
}
