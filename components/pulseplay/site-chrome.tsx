import Link from 'next/link'

export function SiteHeader({ active }: { active: 'match' | 'watch' }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="bg-gradient-primary flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm shadow-primary/40">
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12h4l3-8 4 16 3-8h6" />
              </svg>
            </span>
            <span className="text-base font-bold tracking-tight">
              Pulse<span className="text-gradient">Play</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm" aria-label="Main">
            <Link
              href="/"
              className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                active === 'match'
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Match Centre
            </Link>
            <Link
              href="/watchparty"
              className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                active === 'watch'
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Watch Party
            </Link>
          </nav>
        </div>
        <span className="bg-gradient-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm shadow-primary/30">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          Demo match
        </span>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground md:px-8">
        <p>
          PulsePlay <span className="mx-1">/</span> Live sports companion
        </p>
        <p>Demo data · Scores, predictions, and rooms are illustrative</p>
      </div>
    </footer>
  )
}
