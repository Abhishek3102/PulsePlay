'use client'

import { useState } from 'react'

type RuleCheckResult = {
  answer: string
  citations: string[]
}

export function RuleCheck() {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<RuleCheckResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function ask(e: React.FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/rulecheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'RuleCheck failed')
      setResult(data as RuleCheckResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        RuleCheck · was that call right?
      </h2>
      <form onSubmit={ask} className="mt-4 flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Why was that called a no-ball?"
          aria-label="Ask about a rule or decision"
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Checking…' : 'Check'}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      {result && (
        <div className="mt-4 rounded-xl border border-border bg-background p-3">
          <p className="text-pretty text-sm leading-relaxed">{result.answer}</p>
          {result.citations.length > 0 && (
            <ul className="mt-3 space-y-1 border-t border-border pt-3">
              {result.citations.map((c) => (
                <li key={c} className="text-xs text-muted-foreground">
                  Source: {c}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
