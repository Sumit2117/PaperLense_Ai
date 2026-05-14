'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  CheckCircle2, Circle, Loader2, XCircle, Sparkles,
  ArrowLeft, AlertCircle,
} from 'lucide-react'
import useSWR from 'swr'

interface Step {
  id: number
  emoji: string
  label: string
  desc: string
  duration: number // ms to spend on this step
}

const STEPS: Step[] = [
  { id: 1, emoji: '📄', label: 'Reading content',   desc: 'Extracting and cleaning the paper text',          duration: 8000  },
  { id: 2, emoji: '🔍', label: 'Finding key ideas', desc: 'Identifying core contributions and concepts',      duration: 12000 },
  { id: 3, emoji: '🧮', label: 'Explaining math',   desc: 'Translating equations into plain English',         duration: 10000 },
  { id: 4, emoji: '🗺️', label: 'Mapping concepts',  desc: 'Building the interactive knowledge graph',         duration: 8000  },
]

const fetcher = (url: string) => fetch(url).then(r => r.json())

type StepState = 'waiting' | 'active' | 'done' | 'error'

export default function ProcessingPage() {
  const params = useParams()
  const router  = useRouter()
  const id = params.id as string

  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())

  const { data, error: swrError } = useSWR(
    id ? `/api/status/${id}` : null,
    fetcher,
    {
      refreshInterval: (d) =>
        d?.status === 'completed' || d?.status === 'failed' ? 0 : 2000,
    }
  )

  const status: string = data?.status ?? 'pending'

  // Drive step animation while processing
  useEffect(() => {
    if (status !== 'processing') return

    let elapsed = 0
    const timers: ReturnType<typeof setTimeout>[] = []

    STEPS.forEach((step, idx) => {
      const t = setTimeout(() => {
        setCurrentStep(idx)
        if (idx > 0) {
          setCompletedSteps(prev => new Set([...prev, idx - 1]))
        }
      }, elapsed)
      timers.push(t)
      elapsed += step.duration
    })

    return () => timers.forEach(clearTimeout)
  }, [status])

  // Redirect on completion
  useEffect(() => {
    if (status === 'completed') {
      const t = setTimeout(() => router.push(`/paper/${id}`), 1000)
      return () => clearTimeout(t)
    }
  }, [status, id, router])

  const getStepState = (idx: number): StepState => {
    if (status === 'failed')    return idx === currentStep ? 'error' : completedSteps.has(idx) ? 'done' : 'waiting'
    if (status === 'completed') return 'done'
    if (completedSteps.has(idx)) return 'done'
    if (idx === currentStep && (status === 'processing' || status === 'pending')) return 'active'
    return 'waiting'
  }

  const progressPct = status === 'completed'
    ? 100
    : Math.round((completedSteps.size / STEPS.length) * 85 + (status === 'processing' ? 5 : 0))

  return (
    <div className="page-bg min-h-screen flex flex-col">

      {/* Top bar */}
      <header className="glass border-b border-[var(--border-subtle)]">
        <div className="container-app">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => router.push('/')}
              className="btn-ghost text-sm flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-bold gradient-text">PaperLens AI</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-up">

          {/* Heading */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 animate-pulse-ring"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}>
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              {status === 'completed' ? 'Analysis complete!' :
               status === 'failed'    ? 'Analysis failed'    :
               'Analyzing your paper'}
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {status === 'completed' ? 'Redirecting to your results…' :
               status === 'failed'    ? 'Something went wrong. Please try again.' :
               'This usually takes 20–60 seconds'}
            </p>
          </div>

          {/* Step list */}
          <div className="glass-card p-2 mb-5" style={{ borderRadius: '16px' }}>
            <div className="divide-y divide-[var(--border-subtle)]">
              {STEPS.map((step, idx) => {
                const state = getStepState(idx)
                return (
                  <div
                    key={step.id}
                    className={`step-item ${
                      state === 'active'  ? 'step-item-active'   :
                      state === 'done'    ? 'step-item-done'     :
                      state === 'error'   ? 'step-item-active'   :
                      'step-item-waiting'
                    }`}
                  >
                    {/* Icon */}
                    <div className="shrink-0 w-7 flex justify-center">
                      {state === 'done' && status !== 'failed' ? (
                        <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--success)' }} />
                      ) : state === 'active' ? (
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                      ) : state === 'error' ? (
                        <XCircle className="w-5 h-5" style={{ color: 'var(--danger)' }} />
                      ) : (
                        <Circle className="w-5 h-5" style={{ color: 'var(--text-hint)' }} />
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{step.emoji}</span>
                        <span className={`text-sm font-medium ${
                          state === 'active' ? 'text-white' :
                          state === 'done'   ? '' : ''
                        }`}
                          style={{
                            color: state === 'active' ? 'var(--text-primary)' :
                                   state === 'done'   ? 'var(--text-secondary)' :
                                   'var(--text-hint)'
                          }}>
                          {step.label}
                        </span>
                      </div>
                      {state === 'active' && (
                        <p className="text-xs mt-0.5" style={{ color: '#818cf8' }}>{step.desc}</p>
                      )}
                    </div>

                    {/* Active bars */}
                    {state === 'active' && (
                      <div className="shrink-0 flex items-end gap-0.5 h-4">
                        {[0, 1, 2].map(i => (
                          <div
                            key={i}
                            className="w-[3px] rounded-full bg-indigo-400"
                            style={{
                              height: `${8 + i * 4}px`,
                              animation: `pulse 1s ease-in-out ${i * 0.15}s infinite alternate`,
                              opacity: 0.7,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Progress bar */}
          {status !== 'failed' && (
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-2"
                style={{ color: 'var(--text-muted)' }}>
                <span>Progress</span>
                <span>{progressPct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          {/* Error card */}
          {status === 'failed' && (
            <div className="glass-card p-5 text-center animate-fade-up"
              style={{ borderColor: 'rgba(244,63,94,0.2)' }}>
              <AlertCircle className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--danger)' }} />
              <p className="font-medium mb-1" style={{ color: '#fda4af' }}>Analysis Failed</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                {data?.errorMessage || 'An unexpected error occurred during processing.'}
              </p>
              <button onClick={() => router.push('/')} className="btn-primary" style={{ padding: '9px 20px', fontSize: '0.875rem' }}>
                <ArrowLeft className="w-4 h-4" /> Try again
              </button>
            </div>
          )}

          {/* Complete badge */}
          {status === 'completed' && (
            <div className="flex justify-center animate-fade-up">
              <span className="badge badge-green px-5 py-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Analysis complete · Redirecting…
              </span>
            </div>
          )}

          {/* ID hint */}
          <p className="text-center text-xs mt-6" style={{ color: 'var(--text-hint)' }}>
            Job ID: <code className="font-mono" style={{ color: 'var(--text-muted)' }}>{id}</code>
          </p>
        </div>
      </main>
    </div>
  )
}
