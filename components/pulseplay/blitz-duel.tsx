'use client'

import { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import { Copy, Swords, Timer, Trophy } from 'lucide-react'
import type { DuelRow, MatchStateResponse } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const OPTIONS = ['Dot ball', '1-3 runs', 'Four', 'Six', 'Wicket'] as const
type Option = (typeof OPTIONS)[number]

const SHOT_CLOCK_SECONDS = 10

const RIVAL = { name: 'YorkerYash', iq: 1310, initials: 'YY' }

export function BlitzDuel() {
  const { data, mutate } = useSWR<{ duel: DuelRow | null }>('/api/duels', fetcher, {
    refreshInterval: 3000,
  })
  const duel = data?.duel ?? null
  // SWR dedupes this key with the page-level poll, so no extra requests.
  const { data: matchData } = useSWR<MatchStateResponse>('/api/match', fetcher)
  const myFan = matchData?.leaderboard.find((f) => f.id === 'demo-fan')

  const [phase, setPhase] = useState<'idle' | 'picking' | 'locked'>('idle')
  const [ballIndex, setBallIndex] = useState(0)
  const [picks, setPicks] = useState<Option[]>([])
  const [secondsLeft, setSecondsLeft] = useState(SHOT_CLOCK_SECONDS)
  const [submitting, setSubmitting] = useState(false)
  const [rivalLocked, setRivalLocked] = useState<boolean[]>([])
  const [rivalPicks, setRivalPicks] = useState<(Option | null)[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const rivalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const picksRef = useRef<Option[]>([])
  const ballRef = useRef(0)
  const rivalPicksRef = useRef<(Option | null)[]>([])

  // Reset local state when a resolved duel arrives from the server.
  useEffect(() => {
    if (duel?.status === 'done' && phase !== 'idle') {
      setPhase('idle')
      setPicks([])
      setBallIndex(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duel?.status])

  useEffect(() => {
    return () => {
      if (rivalTimerRef.current) clearTimeout(rivalTimerRef.current)
    }
  }, [])

  function startClock() {
    setSecondsLeft(SHOT_CLOCK_SECONDS)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          // Shot clock expired — the crowd drags you to the safe call.
          lockPick('Dot ball', true)
          return 0
        }
        return s - 1
      })
    }, 1000)
  }

  // The rival "thinks" for a human-feeling window, then locks their call for this ball.
  function scheduleRival(ballIdx: number) {
    if (rivalTimerRef.current) clearTimeout(rivalTimerRef.current)
    setRivalLocked((prev) => {
      const next = [...prev]
      next[ballIdx] = false
      return next
    })
    rivalTimerRef.current = setTimeout(
      () => {
        setRivalLocked((prev) => {
          const next = [...prev]
          next[ballIdx] = true
          return next
        })
      },
      2500 + Math.random() * 4000,
    )
  }

  function beginDuel() {
    picksRef.current = []
    ballRef.current = 0
    rivalPicksRef.current = []
    setPhase('picking')
    setPicks([])
    setRivalPicks([])
    setRivalLocked([])
    setBallIndex(0)
    startClock()
    scheduleRival(0)
  }

  async function lockPick(choice: Option, expired = false) {
    if (timerRef.current) clearInterval(timerRef.current)
    const next = [...picksRef.current]
    next[ballRef.current] = choice
    picksRef.current = next
    setPicks(next)

    if (ballRef.current < 2) {
      ballRef.current += 1
      setBallIndex(ballRef.current)
      startClock()
      scheduleRival(ballRef.current)
      return
    }

    setPhase('locked')
    setSubmitting(true)
    try {
      const res = await fetch('/api/duels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ picks: next }),
      })
      const json = (await res.json()) as { duel?: DuelRow }
      const rp = (json.duel?.rivalPicks ?? []) as (Option | null)[]
      rivalPicksRef.current = rp
      setRivalPicks(rp)
      await mutate()
    } finally {
      setSubmitting(false)
    }
    void expired
  }

  const waiting = phase === 'locked' || (duel?.status === 'open' && phase !== 'picking')
  const result = duel?.status === 'done' ? duel : null
  const xpEarned = result
    ? result.picks.filter((p, i) => p === result.outcomes?.[i]).length * 10 +
      (result.score > result.rivalScore ? 25 : 0)
    : 0
  const [copied, setCopied] = useState(false)

  async function copyFlex() {
    if (!result) return
    const correct = result.picks.filter((p, i) => p === result.outcomes?.[i]).length
    const text = [
      result.score > result.rivalScore
        ? `I beat ${RIVAL.name} ${result.score}-${result.rivalScore} in the Blitz Duel`
        : `Blitz Duel vs ${RIVAL.name}: ${result.score}-${result.rivalScore}`,
      `Called ${correct}/3 balls | Fan IQ: ${myFan?.iq.toLocaleString() ?? '—'} | +${xpEarned} XP`,
      'Called it live on PulsePlay',
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable — leave the button as-is.
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
          <Swords className="h-4 w-4 text-chart-1" aria-hidden="true" />
          Blitz duel
        </h2>
        <span className="text-xs text-muted-foreground">3 balls · 10s shot clock</span>
      </div>

      {phase === 'idle' && !result && (
        <div className="mt-4">
          <p className="text-sm text-muted-foreground text-pretty">
            Call the outcome of the next 3 balls before the shot clock runs out. Beat the rival
            fan&apos;s blind picks to earn Fan IQ — 25 points per exact call.
          </p>
          <button
            onClick={beginDuel}
            className="mt-3 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Start a duel
          </button>
        </div>
      )}

      {phase === 'picking' && (
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">
              Ball {ballIndex + 1} of 3 — what happens next?
            </p>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                secondsLeft <= 3 ? 'bg-destructive/15 text-destructive' : 'bg-muted text-muted-foreground'
              }`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              00:{String(secondsLeft).padStart(2, '0')}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => lockPick(opt)}
                className="rounded-xl border border-input bg-background px-3 py-2 text-sm font-semibold transition hover:border-primary hover:bg-primary/10"
              >
                {opt}
              </button>
            ))}
          </div>
          {picks.length > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              Locked so far: {picks.filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      )}

      {(phase === 'picking' || phase === 'locked') && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chart-1/15 text-xs font-bold text-chart-1"
            aria-hidden="true"
          >
            {RIVAL.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {RIVAL.name} <span className="text-xs font-normal text-muted-foreground">· Fan IQ {RIVAL.iq}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {rivalLocked[ballIndex]
                ? 'Locked in their call.'
                : phase === 'picking'
                  ? 'Thinking over the field…'
                  : 'Locking in…'}
            </p>
          </div>
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              rivalLocked[ballIndex] ? 'bg-chart-2' : 'animate-pulse bg-chart-1'
            }`}
            aria-hidden="true"
          />
        </div>
      )}

      {waiting && (
        <p className="mt-4 text-sm text-muted-foreground">
          Picks locked — the balls are in play. Results land as soon as the over moves on…
        </p>
      )}

      {result && (
        <div className="mt-4 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <Trophy
                className={`h-4 w-4 ${result.score >= result.rivalScore ? 'text-chart-2' : 'text-destructive'}`}
                aria-hidden="true"
              />
              {result.score > result.rivalScore
                ? 'You won the duel!'
                : result.score === result.rivalScore
                  ? 'Dead heat'
                  : 'Rival fan took it'}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              You {result.score} · Rival {result.rivalScore} ·{' '}
              <span className="font-mono text-chart-2">+{xpEarned} XP</span>
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {result.picks.map((pick, i) => {
              const actual = result.outcomes?.[i] ?? '…'
              const hit = pick === actual
              return (
                <li key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Ball {i + 1}</span>
                  <span>
                    You called <strong>{pick}</strong> —{' '}
                    <span className={hit ? 'font-semibold text-chart-2' : 'font-semibold text-destructive'}>
                      {actual}
                    </span>{' '}
                    {hit ? '+25' : '+0'}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex gap-2">
            <button
              onClick={copyFlex}
              className="inline-flex items-center gap-1.5 rounded-xl border border-input bg-background px-3 py-2 text-sm font-semibold transition hover:border-primary hover:bg-primary/10"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copied ? 'Copied!' : 'Copy flex card'}
            </button>
            <button
              onClick={beginDuel}
              disabled={submitting}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              Run it back
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
