// Lightweight rulebook knowledge base for RuleCheck (RAG-lite).
// In production this would live in a vector database with embeddings.

export type RuleEntry = {
  id: string
  keywords: string[]
  law: string
  text: string
}

export const CRICKET_RULEBOOK: RuleEntry[] = [
  {
    id: 'no-ball-front-foot',
    keywords: ['no ball', 'no-ball', 'front foot', 'overstep', 'foot fault'],
    law: 'ICC Playing Conditions — Law 21.5 (No ball: bowler breaking the popping crease)',
    text: 'A no-ball is called when any part of the bowler\'s front foot lands beyond the popping crease at the moment of delivery, and that part is not grounded behind the crease. The penalty is one run plus a free hit in limited-overs cricket. The third umpire reviews front-foot position for every delivery in international matches.',
  },
  {
    id: 'free-hit',
    keywords: ['free hit', 'free-hit'],
    law: 'ICC Playing Conditions — Law 21.5 note (Free hit after no-ball)',
    text: 'Following a no-ball, the next delivery is a free hit. The batter cannot be dismissed off that delivery except by run out, stumped, or hitting the ball twice. The bowler may not change their mode of delivery without informing the umpire.',
  },
  {
    id: 'lbw',
    keywords: ['lbw', 'leg before', 'drsr', 'review', 'umpire\'s call'],
    law: 'MCC Laws of Cricket — Law 36 (LBW) + DRS umpire\'s call',
    text: 'A batter is out LBW if the ball, would have hit the wicket, has not first touched the bat, and either struck the batter on the pad with impact in line with the stumps (or the batter offered no shot). Under DRS, "umpire\'s call" applies when less than half the ball is projected to hit the stumps — the on-field decision stands.',
  },
  {
    id: 'wide',
    keywords: ['wide', 'wide ball'],
    law: 'MCC Laws of Cricket — Law 22 (Wide ball)',
    text: 'A wide is judged by the batter\'s standing position: a ball too far wide of the batter or too high to be hit is a wide, worth one run plus an extra delivery. A ball over the batter\'s shoulder height (above head in a standing position) is also a wide in limited-overs cricket.',
  },
  {
    id: 'caught-behind',
    keywords: ['caught', 'caught behind', 'edge', 'spike', 'snicko', 'ultraedge'],
    law: 'MCC Laws of Cricket — Law 33 (Caught)',
    text: 'A catch is valid if the ball touches the bat or the batter\'s glove (holding the bat) and is then held by a fielder before touching the ground. UltraEdge/Snicko detects audio spikes; a spike coinciding with ball-passing-bat supports the on-field caught decision.',
  },
  {
    id: 'run-out',
    keywords: ['run out', 'direct hit', 'third umpire', 'runout'],
    law: 'MCC Laws of Cricket — Law 38 (Run out)',
    text: 'A batter is run out when the ball is in play and the wicket is fairly put down by a fielder while the batter is out of their ground. Third-umpire reviews use frame-by-frame replays; the decision hinges on which part of the batter\'s body or bat is grounded inside the crease at the moment the bails are dislodged.',
  },
  {
    id: 'catch-boundary',
    keywords: ['boundary', 'six', 'four', 'rope', 'catch on boundary', 'touched the rope'],
    law: 'MCC Laws of Cricket — Law 19 (Boundaries)',
    text: 'A boundary scores four when the ball touches the ground before reaching the boundary rope, and six when it crosses the boundary on the full. A fielder making a catch near the rope must have their entire person (including any contact via shoe) inside the field of play; touching the boundary or beyond while holding the ball makes it six.',
  },
  {
    id: 'over-rate',
    keywords: ['over rate', 'slow over', 'penalty overs'],
    law: 'ICC Playing Conditions — Over-rate sanctions',
    text: 'Fielding sides must complete their overs within the allotted time. Falling short incurs fines for the captain and, in severe cases, a five-run penalty per over short or suspension from bowling for the captain in repeated offences.',
  },
  {
    id: 'powerplay',
    keywords: ['powerplay', 'field restrictions', 'field restrictions'],
    law: 'ICC Playing Conditions — T20 field restrictions',
    text: 'In T20 internationals, overs 1-6 (powerplay) allow a maximum of two fielders outside the 30-yard circle; overs 7-15 allow four; overs 16-20 allow five. Breaching field restrictions results in a no-ball being called.',
  },
  {
    id: 'drs',
    keywords: ['drs', 'decision review', 'review system'],
    law: 'ICC Playing Conditions — Decision Review System',
    text: 'Each team has a limited number of reviews per innings (typically one in T20s). A review is retained if the on-field decision is overturned; it is lost on umpire\'s call or when the review fails. Ball tracking, UltraEdge, and slow-motion replays feed the third umpire\'s decision.',
  },
]

export function retrieveRules(question: string, limit = 3): RuleEntry[] {
  const q = question.toLowerCase()
  const scored = CRICKET_RULEBOOK.map((entry) => ({
    entry,
    score: entry.keywords.reduce((sum, kw) => (q.includes(kw) ? sum + 1 : sum), 0),
  }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
  return scored.map((s) => s.entry)
}
