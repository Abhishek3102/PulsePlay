'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, GraduationCap, X } from 'lucide-react'
import type { Tour } from '@/lib/tour'

// Glowing floating button that opens a step-by-step feature walkthrough.
export function FeatureTour({ tour }: { tour: Tour }) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  const current = tour.steps[step]
  const last = step === tour.steps.length - 1

  function close() {
    setOpen(false)
    setDone(true)
  }

  return (
    <>
      <button
        onClick={() => {
          setStep(0)
          setDone(false)
          setOpen(true)
        }}
        aria-label="Open the feature tour"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-3 text-sm font-bold text-white shadow-lg shadow-primary/40 ring-2 ring-primary/40 transition hover:scale-105"
      >
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" aria-hidden="true" />
        <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
        {done ? 'Tour again' : 'Take the tour'}
      </button>

      {open && current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Feature tour"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image}
              alt={`Illustration for ${current.title}`}
              className="aspect-video w-full object-cover"
            />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
                  Step {step + 1} of {tour.steps.length}
                </span>
                <button
                  onClick={close}
                  aria-label="Close tour"
                  className="rounded-full p-1 text-muted-foreground transition hover:bg-muted"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <h3 className="mt-3 text-lg font-bold tracking-tight text-balance">{current.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">
                {current.body}
              </p>
              {current.tip && (
                <p className="mt-3 rounded-xl border border-chart-3/30 bg-chart-3/10 px-3 py-2 text-xs text-chart-3">
                  <span className="font-bold uppercase tracking-wide">Tip · </span>
                  {current.tip}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-1.5" aria-hidden="true">
                  {tour.steps.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === step ? 'w-5 bg-primary' : 'w-1.5 bg-muted-foreground/40'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  {step > 0 && (
                    <button
                      onClick={() => setStep(step - 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-input px-3 py-2 text-sm font-semibold transition hover:bg-muted"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Back
                    </button>
                  )}
                  {last ? (
                    <button
                      onClick={close}
                      className="bg-gradient-primary rounded-xl px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:opacity-90"
                    >
                      Start exploring
                    </button>
                  ) : (
                    <button
                      onClick={() => setStep(step + 1)}
                      className="bg-gradient-primary inline-flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/25 transition hover:opacity-90"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
