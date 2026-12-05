# PulsePlay — Setup & Run Guide

A real-time, AI-powered live sports companion: AI Match Brain, tactical predictions,
fan rooms, rule explanations, fan IQ, and a full **Watch Party** with WebRTC voice/video
calls, screen sharing, and Socket.IO live chat.

---

## 1. Prerequisites

- **Node.js 20+** (Node 24 recommended)
- **pnpm** (`corepack enable` or `npm i -g pnpm`)
- A **Neon Postgres** database (free at neon.tech) — or any Postgres
- A modern browser (Chrome/Edge/Firefox) — WebRTC needs HTTPS or localhost

## 2. Install

```bash
git clone <your-repo-url> pulseplay
cd pulseplay
pnpm install
```

## 3. Configure environment

```bash
cp .env.sample .env.local
```

Open `.env.local` and set:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon/Postgres pooled connection string |
| `PORT` | No | Server port (defaults to 3000) |
| `AI_GATEWAY_API_KEY` | Only off-Vercel | Vercel AI Gateway key for the AI Match Brain / RuleCheck |

> On Vercel, the AI Gateway key is injected automatically — you only need `DATABASE_URL`.

## 4. Create the database tables

Run this SQL once against your database (Neon SQL editor, `psql`, or any client):

```sql
CREATE TABLE IF NOT EXISTS matches (
  id serial PRIMARY KEY,
  team_a text NOT NULL,
  team_b text NOT NULL,
  format text NOT NULL DEFAULT 'T20',
  status text NOT NULL DEFAULT 'live',
  innings int NOT NULL DEFAULT 2,
  batting_team text NOT NULL,
  score int NOT NULL DEFAULT 0,
  wickets int NOT NULL DEFAULT 0,
  balls int NOT NULL DEFAULT 0,
  target int,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_tick_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id serial PRIMARY KEY,
  match_id int NOT NULL,
  over int NOT NULL,
  ball_in_over int NOT NULL,
  type text NOT NULL,
  text text NOT NULL,
  meta jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS moments (
  id serial PRIMARY KEY,
  match_id int NOT NULL,
  event_id int,
  impact text NOT NULL DEFAULT 'medium',
  title text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS predictions (
  id serial PRIMARY KEY,
  match_id int NOT NULL,
  user_id text NOT NULL,
  question text NOT NULL,
  options jsonb NOT NULL,
  chosen text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  resolved text,
  points int NOT NULL DEFAULT 0,
  resolve_after_ball int NOT NULL,
  resolve_rule jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fans (
  id text PRIMARY KEY,
  name text NOT NULL,
  iq int NOT NULL DEFAULT 1000,
  streak int NOT NULL DEFAULT 0,
  correct int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS fan_messages (
  id serial PRIMARY KEY,
  match_id int NOT NULL,
  user_id text NOT NULL,
  name text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS watch_rooms (
  id serial PRIMARY KEY,
  match_id int NOT NULL,
  name text NOT NULL,
  host text NOT NULL DEFAULT 'demo-fan',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_messages (
  id serial PRIMARY KEY,
  room_id int NOT NULL,
  user_id text NOT NULL,
  name text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

A demo match is seeded automatically on first API call.

## 5. Run in development

```bash
pnpm dev
```

This starts the **custom server** (`server.mjs`) — Next.js and Socket.IO on the
same HTTP server at `http://localhost:3000`. Do not use `next dev` directly;
the Socket.IO signaling server would be missing.

## 6. Run in production

```bash
pnpm build
pnpm start        # NODE_ENV=production node server.mjs
```

Deploy to any **long-running Node host** (Railway, Render, Fly.io, VPS, Docker).
Socket.IO needs persistent WebSocket connections, so plain serverless platforms
(e.g. Vercel functions) cannot host the signaling server as-is.

## 7. Using every feature

| Feature | Where | How |
| --- | --- | --- |
| **Live scoreboard & timeline** | `/` | Auto-refreshes every 4s from the simulated feed |
| **AI Match Brain** | `/` | Moment cards explain key events as they happen |
| **Tactical Arena** | `/` | Create predictions, resolve them, earn Fan IQ points |
| **RuleCheck** | `/` | Ask "is that out?" style rule questions, AI explains |
| **Fan Room** | `/` | Match-level fan chat, persisted in Postgres |
| **Watch Party rooms** | `/watchparty` | Create rooms, or open a shared link `/watchparty?room=<id>` |
| **Room chat** | `/watchparty` | Real-time via Socket.IO; also persisted to Postgres |
| **Voice + video call** | `/watchparty` → Join call | Grant mic/cam; peers mesh via simple-peer + Socket.IO signaling |
| **Screen share** | `/watchparty` → Share screen | Pick a screen/window; everyone sees it live; browser "Stop sharing" auto-reverts |
| **Reactions** | `/watchparty` | Heart / thumbs / fire / celebration — broadcast to the whole room |
| **Share a room** | `/watchparty` | Copy Link (full URL) or Copy Code (room id) |

**Testing calls locally:** open `/watchparty` in two browser tabs (or one normal +
one incognito), join the same room, click **Join call** in both — you'll see and
hear each other. Screen share works the same way.

## 8. WebRTC networking notes

- ICE uses Google + Twilio STUN and free Metered OpenRelay TURN (UDP 80/443, TCP 443),
  configured in `components/watch-party.tsx` (`ICE_SERVERS`).
- For heavy production use, replace the public TURN entries with your own
  Twilio NTS / Cloudflare Calls / self-hosted coturn credentials — same array, nothing else changes.
- Browsers only grant camera/mic/screen access on **HTTPS or localhost**.

## 9. Project structure

```
server.mjs                  # Custom HTTP server: Next.js + Socket.IO
server/socket.mjs           # Signaling: presence, chat, reactions, WebRTC relay
components/socket-provider.tsx  # Global Socket.IO client context
components/watch-party.tsx  # Watch party UI + simple-peer mesh
app/page.tsx                # Match center (scoreboard, AI brain, predictions…)
app/watchparty/page.tsx     # Watch party page (supports ?room=<id>)
app/api/watchparty/route.ts # Rooms + chat persistence API
app/api/match/route.ts      # Match state API
lib/db/                     # Drizzle schema + Postgres pool
lib/engine.ts               # Simulated live match engine
```

## 10. Troubleshooting

- **"Live" badge stays grey** — the Socket.IO server isn't running; make sure you started with `pnpm dev` / `pnpm start` (custom server), not `next dev`.
- **No remote video/audio** — both sides must have joined the call; check the browser blocked camera/mic; behind a strict network, confirm TURN is reachable.
- **Chat doesn't persist after reload** — check `DATABASE_URL` and that the tables from step 4 exist.
- **Port already in use** — set `PORT=3001` in `.env.local`.
