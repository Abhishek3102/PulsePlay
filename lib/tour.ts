export type TourStep = {
  title: string
  // Simple, friendly words — written for a first-time fan.
  body: string
  image: string
  tip?: string
}

export type Tour = {
  id: string
  steps: TourStep[]
}

export const MATCH_TOUR: Tour = {
  id: 'match-centre',
  steps: [
    {
      title: 'Welcome to the Match Centre',
      body:
        'This is your one screen for the whole match. The live score sits on top, and every fun tool — predictions, duels, AI help, fan chat — lives right below it. You never need another app or tab.',
      image: '/tour/scoreboard.png',
      tip: 'The score updates by itself every few seconds. Just watch.',
    },
    {
      title: 'The live scoreboard',
      body:
        'The big glowing card at the top shows who is batting, the score, the overs played, and what the chasing team needs. Think of it as the TV score bug, but always in front of you.',
      image: '/tour/scoreboard.png',
      tip: '"Required rate" tells you how fast the batting team must score to win.',
    },
    {
      title: 'Catch me up (last 5 overs)',
      body:
        'Joined late? Came back after a meeting? Press the "Catch me up" button near the top. The AI reads the last 30 balls and gives you a 3-line story: the turning point, who is under pressure, and what to watch next. It is like a friend whispering "here is what you missed".',
      image: '/tour/ai-brain.png',
      tip: 'Use it any time — it always covers the most recent 5 overs.',
    },
    {
      title: 'AI Match Brain',
      body:
        'These cards are your personal commentator. Whenever something big happens — a six, a wicket, a tight over — the AI writes a short note explaining why it matters and what it means for the game.',
      image: '/tour/ai-brain.png',
      tip: 'New cards appear automatically. No refreshing needed.',
    },
    {
      title: 'Tactical Arena — predict and win XP',
      body:
        'Every over, the app asks a question like "Will this over have a six?". Pick your answer before the over ends. If you are right, you earn Fan IQ points AND XP. Correct calls in a row build a streak that pays even more.',
      image: '/tour/predict.png',
      tip: 'XP = your reward points. Fan IQ = your ranking score. You earn both.',
    },
    {
      title: 'Blitz Duel — beat the rival fan',
      body:
        'Press "Start a duel" and call the next 3 balls before the 10-second shot clock runs out. A rival fan called YorkerYash picks against you at the same time. Beat his score to win a bonus, and every correct ball earns XP.',
      image: '/tour/duel.png',
      tip: 'If the clock hits zero, the app locks in a safe "Dot ball" call for you.',
    },
    {
      title: 'Hot takes — argue, then get receipts',
      body:
        'Post your bold opinion ("India will choke the last over!") and other fans can like it. Feeling brave? Press "Challenge" and the AI checks your take against the real match data and stamps it HELD or BUSTED. Copy the flex card and share the verdict in your group chat.',
      image: '/tour/fans.png',
      tip: 'A "flex card" is a ready-made brag you can paste anywhere.',
    },
    {
      title: 'Rule Check — never Google rules again',
      body:
        'Confused by "what is a free hit?" or "why is there a field restriction?" Type your question in the Rule Check box. The AI answers using real cricket rules in plain words, right while you watch.',
      image: '/tour/ai-brain.png',
    },
    {
      title: 'Fan Room and the leaderboard',
      body:
        'The Fan Room is the live chat where everyone reacts ball by ball. On the right, the Fan IQ leaderboard ranks you against other fans by points, and shows the XP you have collected so far.',
      image: '/tour/fans.png',
      tip: 'Every correct prediction and duel win pushes you up the board.',
    },
    {
      title: 'AI Match Companion — ask anything',
      body:
        'The chat box on the bottom right is your personal analyst. Ask "why is the required rate changing?" or "what should the batting side do next?" and it answers using the live match situation.',
      image: '/tour/ai-brain.png',
      tip: 'Try the suggested questions first — one tap and you get an answer.',
    },
  ],
}

export const WATCH_TOUR: Tour = {
  id: 'watch-party',
  steps: [
    {
      title: 'Welcome to Watch Party',
      body:
        'Watching alone is boring. Watch Party lets you create a room, share a join link, and watch the match together with live chat and reactions — like a virtual living room for the game.',
      image: '/tour/watch.png',
    },
    {
      title: 'Join or create a room',
      body:
        'On this page you will see a list of open rooms with how many fans are inside. Tap any room to jump in, or press "Create room" to start your own and invite friends.',
      image: '/tour/watch.png',
      tip: 'Rooms are instant — no sign-up, no downloads.',
    },
    {
      title: 'Inside a room: video and chat',
      body:
        'Once inside, the match stream sits in the middle, the room chat runs beside it, and quick reaction buttons let you fire hearts and fire emojis without typing. Everyone in the room sees the same moment together.',
      image: '/tour/watch.png',
      tip: 'Use the copy-link button to drop your room link into any group chat.',
    },
    {
      title: 'Keep playing while you watch',
      body:
        'The Match Centre tools — predictions, duels, hot takes — keep running while you are in a room. Switch between the two tabs any time; your XP and Fan IQ follow you everywhere.',
      image: '/tour/duel.png',
    },
  ],
}
