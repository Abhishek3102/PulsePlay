export type MatchRow = {
  id: number
  teamA: string
  teamB: string
  format: string
  status: string
  innings: number
  battingTeam: string
  score: number
  wickets: number
  balls: number
  target: number | null
}

export type EventRow = {
  id: number
  matchId: number
  over: number
  ballInOver: number
  type: string
  text: string
}

export type MomentRow = {
  id: number
  matchId: number
  impact: string
  title: string
  body: string
}

export type PredictionRow = {
  id: number
  matchId: number
  userId: string
  question: string
  options: string[]
  chosen: string
  status: string
  resolved: string | null
  points: number
}

export type FanRow = {
  id: string
  name: string
  iq: number
  xp: number
  streak: number
  correct: number
  total: number
}

export type MatchStateResponse = {
  match: MatchRow
  events: EventRow[]
  moments: MomentRow[]
  openPredictions: PredictionRow[]
  resolvedPredictions: PredictionRow[]
  leaderboard: FanRow[]
  voteCounts: Record<number, Record<string, number>>
}

export type HotTakeRow = {
  id: number
  matchId: number
  userId: string
  name: string
  text: string
  likes: number
  verdict: string | null
  verdictText: string | null
  likedByMe: boolean
  createdAt: string
}

export type DuelRow = {
  id: number
  matchId: number
  userId: string
  startBall: number
  picks: string[]
  outcomes: string[] | null
  score: number
  rivalScore: number
  rivalPicks: string[] | null
  status: string
}

export type FanMessageRow = {
  id: number
  matchId: number
  userId: string
  name: string
  text: string
  createdAt: string
}
