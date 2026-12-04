// PulsePlay Match Brain — deterministic cricket event simulator + moment engine.
// Numeric event detection is deterministic; AI is reserved for explanations.

export const BALL_INTERVAL_MS = 3500
export const TOTAL_BALLS = 120 // 20 overs

export type BallOutcome = {
  runs: number
  wicket: boolean
  extra?: 'wide' | 'no-ball'
}

export type MatchState = {
  id: number
  teamA: string
  teamB: string
  battingTeam: string
  score: number
  wickets: number
  balls: number
  target: number | null
  status: string
}

function rand() {
  return Math.random()
}

export function simulateBall(phase: 'powerplay' | 'middle' | 'death'): BallOutcome {
  const r = rand()
  // Wicket probability rises in the death overs
  const wicketP = phase === 'death' ? 0.07 : phase === 'middle' ? 0.045 : 0.035
  if (r < wicketP) return { runs: 0, wicket: true }
  const r2 = rand()
  if (phase === 'death') {
    if (r2 < 0.16) return { runs: 6, wicket: false }
    if (r2 < 0.36) return { runs: 4, wicket: false }
    if (r2 < 0.62) return { runs: 1, wicket: false }
    if (r2 < 0.7) return { runs: 2, wicket: false }
    return { runs: 0, wicket: false }
  }
  if (phase === 'powerplay') {
    if (r2 < 0.1) return { runs: 6, wicket: false }
    if (r2 < 0.3) return { runs: 4, wicket: false }
    if (r2 < 0.62) return { runs: 1, wicket: false }
    if (r2 < 0.72) return { runs: 2, wicket: false }
    return { runs: 0, wicket: false }
  }
  if (r2 < 0.05) return { runs: 6, wicket: false }
  if (r2 < 0.18) return { runs: 4, wicket: false }
  if (r2 < 0.6) return { runs: 1, wicket: false }
  if (r2 < 0.72) return { runs: 2, wicket: false }
  return { runs: 0, wicket: false }
}

export function phaseForBall(balls: number): 'powerplay' | 'middle' | 'death' {
  const over = balls / 6
  if (over < 6) return 'powerplay'
  if (over >= 16) return 'death'
  return 'middle'
}

export function oversText(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`
}

export function requiredRunRate(target: number, score: number, balls: number) {
  const remaining = Math.max(target - score, 0)
  const ballsLeft = Math.max(TOTAL_BALLS - balls, 1)
  return (remaining * 6) / ballsLeft
}

export type MomentDraft = {
  impact: 'high' | 'medium'
  title: string
  body: string
}

// The Match Brain: turns a raw ball outcome into a fan-facing Moment Card.
export function buildMoment(
  state: MatchState,
  outcome: BallOutcome,
  over: number,
): MomentDraft | null {
  const chasing = state.target != null
  const need = chasing ? Math.max((state.target as number) - state.score, 0) : null
  const ballsLeft = TOTAL_BALLS - state.balls
  const rrr = need != null && ballsLeft > 0 ? ((need * 6) / ballsLeft).toFixed(1) : null

  if (outcome.wicket) {
    const body = chasing && need != null
      ? `A key batter is dismissed with ${need} still needed from ${ballsLeft} balls. The batting depth is thinner now, and the required rate sits at ${rrr}. Watch whether the new batter can rotate strike immediately or whether the bowling side squeezes the dot balls.`
      : `A wicket falls at a moment when the batting side was building momentum. The new batter must rebuild while the bowling attack smells blood.`
    return { impact: 'high', title: 'Wicket — massive turning point', body }
  }
  if (outcome.runs === 6) {
    const body = chasing && need != null
      ? `A maximum! The chase now needs ${need} from ${ballsLeft} balls (RRR ${rrr}). The momentum needle just swung toward the batting side — expect the field to spread or the bowler to try the yorker next.`
      : `A huge six shifts the momentum. The bowling captain will consider a field change or a bowling change before the next over.`
    return { impact: 'high', title: 'Momentum is shifting', body }
  }
  if (outcome.runs === 4 && over >= 15) {
    const body = chasing && need != null
      ? `A boundary in the death overs keeps the chase alive: ${need} needed from ${ballsLeft} balls at RRR ${rrr}. Every dot ball from here is gold dust for the fielding side.`
      : `A boundary late in the innings pushes the total upward. The death-overs plan is working.`
    return { impact: 'medium', title: 'Death-overs boundary', body }
  }
  if (chasing && need != null && rrr != null && Number(rrr) > 11 && state.balls % 12 === 0) {
    return {
      impact: 'medium',
      title: 'Required rate climbing',
      body: `The required run rate has climbed to ${rrr} with ${need} needed from ${ballsLeft} balls. The batting side must decide between consolidation and an all-out assault — this is where chases are won or lost.`,
    }
  }
  return null
}

export type PredictionDraft = {
  question: string
  options: string[]
  resolveAfterBall: number
  resolveRule: { type: 'overRuns'; over: number; threshold: number; direction: string }
}

// Tactical Arena: one prediction opportunity at the start of each over.
export function buildPredictionOpportunity(state: MatchState): PredictionDraft | null {
  if (state.status !== 'live') return null
  const currentOver = Math.floor(state.balls / 6)
  const nextOver = currentOver + 1
  if (nextOver > 20) return null
  const chasing = state.target != null
  const need = chasing ? Math.max((state.target as number) - state.score, 0) : null
  const ballsLeft = TOTAL_BALLS - state.balls
  const rrr = need != null && ballsLeft > 0 ? (need * 6) / ballsLeft : null

  if (rrr != null && rrr > 10) {
    return {
      question: `Over ${nextOver + 1}: will it produce more than 10 runs?`,
      options: ['10+ runs', 'Under 10 runs'],
      resolveAfterBall: (nextOver + 1) * 6,
      resolveRule: { type: 'overRuns', over: nextOver + 1, threshold: 10, direction: 'over' },
    }
  }
  if (rrr != null && rrr < 6) {
    return {
      question: `Over ${nextOver + 1}: will a wicket fall?`,
      options: ['Wicket falls', 'No wicket'],
      resolveAfterBall: (nextOver + 1) * 6,
      resolveRule: { type: 'overRuns', over: nextOver + 1, threshold: 0, direction: 'wicket' },
    }
  }
  return {
    question: `Over ${nextOver + 1}: will it produce more than 8 runs?`,
    options: ['8+ runs', 'Under 8 runs'],
    resolveAfterBall: (nextOver + 1) * 6,
    resolveRule: { type: 'overRuns', over: nextOver + 1, threshold: 8, direction: 'over' },
  }
}

export function resolvePrediction(
  rule: { type: string; over: number; threshold: number; direction: string },
  overRuns: number,
  overWickets: number,
  options: string[],
): string {
  if (rule.direction === 'wicket') return overWickets > 0 ? options[0] : options[1]
  return overRuns > rule.threshold ? options[0] : options[1]
}
