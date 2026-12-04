import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'
import { MATCH_MODEL } from '@/lib/ai'
import { ensureDemoMatch, getMatchState } from '@/lib/engine'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, matchId }: { messages: UIMessage[]; matchId?: number } = await req.json()
  const id = matchId ?? (await ensureDemoMatch())
  const state = await getMatchState(id)
  if (!state) {
    return new Response('Match not found', { status: 404 })
  }

  const { match, events, moments } = state
  const recentEvents = events.slice(-12).map((e) => `- ${e.text}`).join('\n')
  const recentMoments = moments.slice(-3).map((m) => `- [${m.impact}] ${m.title}: ${m.body}`).join('\n')
  const need = match.target != null ? Math.max(match.target - match.score, 0) : null
  const ballsLeft = 120 - match.balls
  const rrr = need != null && ballsLeft > 0 ? ((need * 6) / ballsLeft).toFixed(1) : 'n/a'

  const context = `You are the PulsePlay AI Match Companion, a sharp cricket analyst embedded in a live second-screen app. Answer ONLY questions about the current match, cricket tactics, and cricket rules. Be concise (max 120 words), concrete, and use the live match data below. If asked something unrelated, steer back to the match.

LIVE MATCH CONTEXT (simulated demo match):
${match.teamA} vs ${match.teamB}, ${match.format}. ${match.battingTeam} batting: ${match.score}/${match.wickets} after ${Math.floor(match.balls / 6)}.${match.balls % 6} overs. Target: ${match.target ?? 'n/a'}. ${need != null ? `Need ${need} from ${ballsLeft} balls (RRR ${rrr}).` : ''} Status: ${match.status}.

RECENT EVENTS:
${recentEvents}

RECENT AI MOMENT CARDS:
${recentMoments}

Label simulated data as demo if the user asks whether it is live.`

  const result = streamText({
    model: MATCH_MODEL,
    system: context,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: () =>
        'AI Gateway is not available for this team yet — add a credit card in the Vercel dashboard (AI Gateway settings) to enable free gateway credit, then try again.',
    }),
  })
}
