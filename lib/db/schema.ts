import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core'

export const matches = pgTable('matches', {
  id: serial('id').primaryKey(),
  teamA: text('team_a').notNull(),
  teamB: text('team_b').notNull(),
  format: text('format').notNull().default('T20'),
  status: text('status').notNull().default('live'),
  innings: integer('innings').notNull().default(2),
  battingTeam: text('batting_team').notNull(),
  score: integer('score').notNull().default(0),
  wickets: integer('wickets').notNull().default(0),
  balls: integer('balls').notNull().default(0),
  target: integer('target'),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  lastTickAt: timestamp('last_tick_at', { withTimezone: true }).notNull().defaultNow(),
})

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  over: integer('over').notNull(),
  ballInOver: integer('ball_in_over').notNull(),
  type: text('type').notNull(),
  text: text('text').notNull(),
  meta: jsonb('meta'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const moments = pgTable('moments', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  eventId: integer('event_id'),
  impact: text('impact').notNull().default('medium'),
  title: text('title').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const predictions = pgTable('predictions', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  userId: text('user_id').notNull(),
  question: text('question').notNull(),
  options: jsonb('options').notNull(),
  chosen: text('chosen').notNull(),
  status: text('status').notNull().default('open'),
  resolved: text('resolved'),
  points: integer('points').notNull().default(0),
  resolveAfterBall: integer('resolve_after_ball').notNull(),
  resolveRule: jsonb('resolve_rule'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const fans = pgTable('fans', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  iq: integer('iq').notNull().default(1000),
  xp: integer('xp').notNull().default(0),
  streak: integer('streak').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  total: integer('total').notNull().default(0),
})

export const fanMessages = pgTable('fan_messages', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const watchRooms = pgTable('watch_rooms', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  name: text('name').notNull(),
  host: text('host').notNull().default('demo-fan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const hotTakes = pgTable('hot_takes', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  text: text('text').notNull(),
  likes: integer('likes').notNull().default(0),
  verdict: text('verdict'),
  verdictText: text('verdict_text'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const duels = pgTable('duels', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull(),
  userId: text('user_id').notNull(),
  startBall: integer('start_ball').notNull(),
  picks: jsonb('picks').notNull(),
  outcomes: jsonb('outcomes'),
  score: integer('score').notNull().default(0),
  rivalScore: integer('rival_score').notNull().default(0),
  rivalPicks: jsonb('rival_picks'),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const hotTakeLikes = pgTable(
  'hot_take_likes',
  {
    takeId: integer('take_id').notNull(),
    userId: text('user_id').notNull(),
  },
  (t) => [primaryKey({ columns: [t.takeId, t.userId] })],
)

export const roomMessages = pgTable('room_messages', {
  id: serial('id').primaryKey(),
  roomId: integer('room_id').notNull(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
