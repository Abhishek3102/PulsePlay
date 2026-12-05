import { NextResponse } from 'next/server'
import { ensureDemoMatch, getMatchState } from '@/lib/engine'

export const dynamic = 'force-dynamic'

export async function GET() {
  const matchId = await ensureDemoMatch()
  const state = await getMatchState(matchId)
  if (!state) return NextResponse.json({ error: 'Match not found' }, { status: 404 })
  return NextResponse.json(state)
}
