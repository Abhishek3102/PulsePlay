PulsePlay – Detailed Project Overview
1. Project Summary  
PulsePlay is a real‑time, AI‑powered live‑sports companion web app. It combines a live scoreboard, AI‑generated match commentary, tactical predictions, rule explanations, fan chat, and a full‑featured Watch Party with WebRTC voice/video, screen‑share, and reactions. The app is built with Next.js 14 (app router), Tailwind CSS, Socket.IO for real‑time signaling, and simple‑peer for peer‑to‑peer media mesh. Data is stored in a Postgres database (via Drizzle ORM) and the match state is simulated by a lightweight engine that pushes events every few seconds.
The project is bootstrapped with pnpm and runs on http://localhost:3000 (configurable via PORT env variable). Production deployment uses the custom server (server.mjs) because Socket.IO requires a persistent HTTP process.
2. High‑Level Project Structure  
C:\dream 11\
├─ server.mjs                # Custom HTTP server: Next.js + Socket.IO
├─ server/socket.mjs         # Socket.IO signaling: presence, chat, reactions, WebRTC relay
├─ components/
│  ├─ watch-party.tsx        # Watch‑party UI (video grid, controls, chat, reactions)
│  └─ pulseplay/
│     ├─ scoreboard.tsx      # Live score & innings info
│     ├─ event-timeline.tsx  # Ball‑by‑ball event list
│     ├─ moment-card.tsx     # AI Match Brain moment cards
│     ├─ tactical-arena.tsx  # Prediction lock/choose UI
│     ├─ rulecheck.tsx       # AI‑powered rule‑question UI
│     ├─ fan-room.tsx        # Fan‑room persistent chat
│     ├─ fan-iq.tsx          # Fan IQ leaderboard
│     └─ match-companion.tsx # AI companion/chat (placeholder)
├─ app/
│  ├─ page.tsx               # Match centre (home page “/”)
│  └─ watchparty/
│     └─ page.tsx            # Watch‑party page (“/watchparty”)
├─ app/api/
│  ├─ match/route.ts         # Match‑state API
│  ├─ watchparty/route.ts   # Watch‑room & chat persistence
│  ├─ fanroom/route.ts      # Fan‑room chat persistence
│  ├─ rulecheck/route.ts    # AI rule‑explanation endpoint
│  └─ predictions/route.ts  # Prediction‑lock API
├─ lib/
│  ├─ db/                    # Drizzle schema + Postgres pool
│  └─ engine.ts              # Simulated live‑match engine
├─ components.json           # Tailwind‑MUI config
├─ next-env.d.ts
├─ steps.md                  # Setup, run‑guide & feature matrix
└─ pnpm‑lock.yaml
3. Page‑by‑Page Description  
3.1. Home / Match Centre – app/page.tsx (URL /)
The match centre is the default landing page. It aggregates all non‑Watch‑Party features into a single responsive grid.
Section	What it shows
Header	App name “PulsePlay”, subtitle, Watch‑Party link
Live Scoreboard	Auto‑refreshes every 4 s from the simulated feed; shows teams, innings, score, wickets, balls, target
AI Match Brain	“Moment cards” that explain key events (e.g., “wicket”, “six”) as they happen. Pulls from data.moments.
Event Timeline	Chronological list of ball‑by‑ball events (overs, type, text).
Tactical Arena	Displays the current “opportunity” (e.g., “Next batter to six?”). Users can lock a prediction choice; resolved predictions earn Fan IQ points.
RuleCheck	Text box to ask a cricket‑rule question (e.g., “Why was that a no‑ball?”). Sends to /api/rulecheck which uses an AI gateway to return an answer with citations.
FanIQ Leaderboard	Shows top fans, their IQ, streak, correct/total counts.
Fan Room	Persistent, Socket.IO‑backed chat for the current match. Messages are also stored in Postgres.
Match Companion	Small AI chat widget that can answer match‑related questions (calls the same AI gateway).
Data flow  
- useSWR<MatchStateResponse>('/api/match', …) refreshes every 4 s.  
- The /api/match endpoint returns: match, moments, events, openPredictions, resolvedPredictions, leaderboard.  
- All UI components read from this shared SWR cache.
3.2. Watch Party – app/watchparty/page.tsx (URL /watchparty)
The Watch Party page is a self‑contained real‑time room where users can watch and talk to each other while watching the match.
Feature	Description
Room list / creation	Shows existing rooms for the current match; user can type a new room name and create it.
Join a room	Clicking a room automatically joins via Socket.IO; user is prompted to grant mic/camera.
Voice + video call	Each participant’s local stream is shared; peers are meshed with simple‑peer using STUN/TURN servers. Video grid adapts to number of participants (2‑column, 3‑column, full‑screen screen‑share).
Screen share	Users can share their entire screen (or a specific window). The screen stream replaces the camera feed for all peers.
Real‑time chat	Socket.IO chat room per watch‑party. Messages are also persisted to Postgres (room_messages table).
Reactions	Four emote icons (Heart, Thumbs, Fire, Party Popper). When clicked, a floating animation appears and is broadcast to the whole room.
Copy share link / code	One‑click copy of either the full URL (/watchparty?room=<id>) or just the room ID.
Leave call	Stops own media, destroys peer connections, removes user from the room.
Key technical details  
- ICE servers are defined in components/watch-party.tsx (ICE_SERVERS) using Google STUN, Twilio STUN, and free Metered OpenRelay TURN (UDP 80/443, TCP 443).  
- Media constraints: camera & mic are only available on HTTPS or localhost.  
- The signalling server is the custom server.mjs; Socket.IO events prefixed with wp: (watch‑party) and voice: (media).  
- Chat & reactions are room‑scoped: each room has its own roomId; data is persisted per room.
3.3. Sub‑pages (under the same URL path)  
- /watchparty?room=<id> – Opens a specific existing room if the room query param matches; otherwise shows the room‑selection UI.  
- The page is fully client‑side after the initial load; all state (room, streams, chat) lives in React state + Socket.IO.
4. Feature Catalogue  
Feature
Live scoreboard & timeline
AI Match Brain
Tactical Arena
RuleCheck
Fan Room
FanIQ Leaderboard
Match Companion
Watch Party – room creation & listing
Watch Party – join call
Watch Party – screen share
Watch Party – real‑time chat
Watch Party – reactions
Watch Party – copy link/code
WebRTC networking
Testing locally
5. API Surface (key endpoints)
Endpoint	Method	Purpose
/api/match	GET	Current match state (score, moments, events, predictions, leaderboard)
/api/watchparty	POST	Create room, send message, reaction, screen event
/api/fanroom	POST	Send a fan‑room message
/api/rulecheck	POST	Ask a cricket‑rule question
/api/predictions	POST	Lock a prediction choice
All API routes are typed with the project’s internal types (lib/types.ts) and use Drizzle ORM to write to Postgres.
6. Data Model (core tables)
Table	Important columns
matches	id, team_a, team_b, status, score, wickets, balls, target, started_at
events	match_id, over, ball_in_over, type, text, meta
moments	match_id, impact, title, body
predictions	match_id, user_id, question, options, chosen, status, points, resolve_after_ball
fans	id, name, iq, streak, correct, total
fan_messages	match_id, user_id, name, text
watch_rooms	id, match_id, name, host
room_messages	room_id, user_id, name, text
The simulated engine (lib/engine.ts) periodically ticks (every few seconds) and inserts new events, moments, and updates openPredictions/resolvedPredictions that the front‑page SWR cache picks up automatically.
7. How to Run the Project (from steps.md)
# 1️⃣ Clone & install
git clone <repo-url> pulseplay
cd pulseplay
pnpm install          # installs all deps (including pnpm)

# 2️⃣ Configure environment
cp .env.sample .env.local   # edit .env.local
# Required: DATABASE_URL (Neon/Postgres connection string)
# Optional: PORT (defaults to 3000)
# Optional: AI_GATEWAY_API_KEY (if not on Vercel)

# 3️⃣ Create database tables (run once)
psql "$DATABASE_URL" < schema.sql   # the SQL from steps.md §4

# 4️⃣ Start the dev server (custom server required for Socket.IO)
pnpm dev          # runs server.mjs + Next.js on http://localhost:3000

# 5️⃣ Production build & start
pnpm build
pnpm start        # NODE_ENV=production node server.mjs
Notable commands
- pnpm dev starts the custom server (server.mjs) which aggregates Next.js pages and Socket.IO. Do not use next dev directly – the signalling server would be missing.
- pnpm start runs the production build; remember to keep the process running for persistent WebSocket connections.
8. Quick Feature‑to‑Page Mapping (for reference)
Feature
Live scoreboard & timeline
AI Match Brain (moment cards)
Event timeline
Tactical Arena (predictions)
RuleCheck (AI rule explanation)
FanIQ leaderboard
Fan Room chat
Match Companion AI chat
Watch Party – create/join room
Watch Party – voice/video call
Watch Party – screen share
Watch Party – chat & reactions
🎯 Bottom line  
PulsePlay is a full‑stack, real‑time sports‑companion app that lets fans watch, predict, discuss, and even video‑call while a match runs. The core experience lives on two routes:
- / – a rich “match centre” displaying score, AI commentary, tactical predictions, rule answers, fan chat, and a quick link to the Watch Party.  
- /watchparty – a dedicated WebRTC‑powered room where a group can talk, share screens, react, and chat persistently.
All data flows through a Postgres backend, re‑filled every few seconds by a simulated match engine, and real‑time state is kept in sync via Socket.IO. The codebase is fully typed (TypeScript) and uses modern Next.js 14 App Router, Tailwind CSS, and peer‑to‑peer media via simple‑peer.


---

Both features are built and pushed to v0/watch-party (commit c1f124a):

1. Catch Me Up (last 5 overs). A "Catch me up (last 5 overs)" button now sits in the Match Centre header next to the watch-parties link. Clicking it sends the last 30 ball events plus the live match state to gemini-3.5-flash-lite and opens a "Story so far" modal with exactly the three bullets you specified: Turning Point (the ball where momentum shifted), Pressure Index (who's trapped — dot-ball streaks, RRR spikes), and Watch Next (one tactical cue for the next 12 balls). It has a loading state, a graceful fallback message if the model is unavailable, and closes with X or by clicking outside.

2. Copy Flex Card. One-click shareable flex text on both surfaces:

Blitz Duel result card — copies "I beat YorkerYash 50-25 in the Blitz Duel / Called 2/3 balls | Fan IQ: 1,325 | +45 XP / Called it live on PulsePlay" (pulls your live Fan IQ from the shared SWR cache, no extra requests).
Hot Takes verdict card — copies "Receipts: take BUSTED/HELD" plus the take, the author, and the AI verdict text, ready to paste into a WhatsApp group.
Both buttons show "Copied!" feedback for 2 seconds. Typecheck passes. Reminder: the Catch Me Up briefing (like all AI features) needs GEMINI_API_KEY set in Settings → Vars to return real analysis — without it you'll see the graceful fallback.

---

The guided feature tour is live on both pages — pushed to v0/watch-party (commit 9205cfc) and verified in the browser:

Glowing "Take the tour" button floats in the bottom-right corner of every page — a gradient pill with a pulsing ping ring so first-time users can't miss it. After finishing, it reads "Tour again".
Step-by-step walkthrough modal with a full-width illustration on every slide, a "Step X of Y" badge, progress dots, Back/Next buttons, and a "Start exploring" finish button.
Match Centre tour: 10 detailed steps in simple words — welcome, live scoreboard, Catch Me Up, AI Match Brain, Tactical Arena (explains XP and streaks), Blitz Duel (explains the rival and shot clock), Hot Takes with receipts, Rule Check, Fan Room + leaderboard, and the AI Match Companion. Each step includes an amber "Tip" callout.
Watch Party tour: 4 steps — joining/creating rooms, in-room video and chat, sharing the room link, and how Match Centre tools keep running alongside.
6 custom illustrations were generated in the app's violet-cyan style (scoreboard, AI brain, predictions, duel, fan feed, watch party) and served from /public/tour/.
Typecheck passes; the tour modal was click-tested in the browser and renders correctly.