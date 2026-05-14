'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import {
  ArrowLeft, Sparkles, BookOpen, Lightbulb, Brain, Calculator,
  GitBranch, Layers, FlaskConical, Rocket, ChevronDown, ChevronUp,
  ExternalLink, Copy, Check, Tag, AlertCircle, Loader2,
} from 'lucide-react'

const MindMapView = dynamic(() => import('@/components/paper/MindMapView'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-400" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading mind map…</p>
      </div>
    </div>
  ),
})

/* ── Types ─────────────────────────────────────────────────── */
interface Concept  { term: string; definition: string; color?: string }
interface Equation { latex: string; human_translation: string }
interface MindNode { id: string; label: string; children?: MindNode[] }
interface LCard    { type: string; title: string; content: string }

interface Analysis {
  title: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  problem_summary: string
  method_summary: string
  key_concepts: Concept[]
  equations: Equation[]
  mind_map: MindNode
  learning_cards: LCard[]
}

interface Paper {
  id: string; title: string | null; sourceType: string
  fileUrl: string | null; status: string; analysisJson: Analysis | null
}

/* ── Constants ─────────────────────────────────────────────── */
const DIFFICULTY_STYLE: Record<string, string> = {
  Beginner:     'badge-green',
  Intermediate: 'badge-amber',
  Advanced:     'badge-rose',
}

const CARD_CLASSES: Record<string, string> = {
  Problem:     'lcard-Problem',
  Idea:        'lcard-Idea',
  Method:      'lcard-Method',
  Result:      'lcard-Result',
  Application: 'lcard-Application',
}

const CARD_ICONS: Record<string, React.ElementType> = {
  Problem:     Lightbulb,
  Idea:        Brain,
  Method:      FlaskConical,
  Result:      Check,
  Application: Rocket,
}

type Section = { id: string; label: string; icon: React.ElementType }

/* ── Page Component ────────────────────────────────────────── */
export default function PaperPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [paper, setPaper] = useState<Paper | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [activeSection, setActiveSection] = useState('summary')
  const [expandedConcept, setExpandedConcept] = useState<string | null>(null)
  const [expandedEq, setExpandedEq] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch(`/api/paper/${id}`)
      .then(r => r.json())
      .then(d => { setPaper(d); setLoading(false) })
      .catch(e => { setFetchError(e.message); setLoading(false) })
  }, [id])

  const copyText = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const a = paper?.analysisJson

  if (loading)          return <FullPageLoader />
  if (fetchError || !a) return <FullPageError msg={fetchError || 'Analysis data not found'} onBack={() => router.push('/')} />

  const sections: Section[] = [
    { id: 'summary',  label: 'Summary',   icon: BookOpen    },
    { id: 'concepts', label: 'Concepts',  icon: Tag         },
    { id: 'math',     label: 'Math',      icon: Calculator  },
    { id: 'mindmap',  label: 'Mind Map',  icon: GitBranch   },
    { id: 'cards',    label: 'Cards',     icon: Layers      },
    ...(paper?.fileUrl ? [{ id: 'preview', label: 'PDF', icon: ExternalLink }] : []),
  ]

  return (
    <div className="page-bg min-h-screen flex flex-col">

      {/* ── Sticky header ── */}
      <header className="sticky top-0 z-40 glass border-b border-[var(--border-subtle)]">
        <div className="container-app">
          {/* Top row */}
          <div className="flex items-center gap-3 h-14">
            <button onClick={() => router.push('/')} className="btn-ghost shrink-0" style={{ padding: '6px 10px' }}>
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline text-sm">Back</span>
            </button>

            <div className="flex-1 min-w-0 flex items-center gap-3">
              <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                {a.title || paper?.title || 'Research Paper'}
              </p>
              <span className={`badge shrink-0 hidden sm:inline-flex ${DIFFICULTY_STYLE[a.difficulty] || 'badge-indigo'}`}>
                {a.difficulty}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-bold gradient-text">PaperLens AI</span>
            </div>
          </div>

          {/* Section nav */}
          <div className="section-nav pb-3">
            {sections.map(({ id: sid, label, icon: Icon }) => (
              <button
                key={sid}
                onClick={() => setActiveSection(sid)}
                className={`section-nav-btn ${activeSection === sid ? 'section-nav-btn-active' : ''}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 container-app py-8">

        {/* ══ SUMMARY ══ */}
        {activeSection === 'summary' && (
          <div className="animate-fade-up max-w-4xl mx-auto space-y-5">

            {/* Title card */}
            <div className="glass-card p-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03]"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }} />
              <div className="relative">
                <div className="flex flex-wrap items-start gap-3 mb-3">
                  <span className={`badge ${DIFFICULTY_STYLE[a.difficulty] || 'badge-indigo'}`}>
                    {a.difficulty} Level
                  </span>
                  <span className="badge badge-indigo">{paper?.sourceType?.toUpperCase()}</span>
                </div>
                <h1 className="text-xl font-bold leading-snug mb-4"
                  style={{ color: 'var(--text-primary)' }}>
                  {a.title}
                </h1>
                <button
                  onClick={() => copyText(a.title)}
                  className="btn-ghost text-xs"
                  style={{ padding: '5px 10px' }}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy title'}
                </button>
              </div>
            </div>

            {/* Problem + Method */}
            <div className="card-grid-2">
              <div className="glass-card p-5">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.2)' }}>
                    <Lightbulb className="w-4 h-4" style={{ color: '#fda4af' }} />
                  </div>
                  <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>The Problem</h2>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {a.problem_summary}
                </p>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <FlaskConical className="w-4 h-4 text-indigo-400" />
                  </div>
                  <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>The Method</h2>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {a.method_summary}
                </p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="glass-card p-4">
              <div className="grid grid-cols-3 gap-4 divide-x divide-[var(--border-subtle)]">
                {[
                  { label: 'Concepts', value: a.key_concepts.length },
                  { label: 'Equations', value: a.equations.length },
                  { label: 'Cards', value: a.learning_cards.length },
                ].map(({ label, value }) => (
                  <div key={label} className="text-center px-2">
                    <p className="text-2xl font-black gradient-text">{value}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ CONCEPTS ══ */}
        {activeSection === 'concepts' && (
          <div className="animate-fade-up max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Key Concepts</h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {a.key_concepts.length} concepts · click any chip to expand
                </p>
              </div>
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-2 mb-6">
              {a.key_concepts.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setExpandedConcept(expandedConcept === c.term ? null : c.term)}
                  className={`chip ${expandedConcept === c.term ? 'chip-active' : ''}`}
                >
                  {c.term}
                  {expandedConcept === c.term
                    ? <ChevronUp className="w-3 h-3" />
                    : <ChevronDown className="w-3 h-3" />}
                </button>
              ))}
            </div>

            {/* Expanded definition */}
            {expandedConcept && (
              <div className="glass-card p-5 mb-6 animate-fade-up"
                style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
                <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{expandedConcept}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {a.key_concepts.find(c => c.term === expandedConcept)?.definition}
                </p>
              </div>
            )}

            {/* All concepts grid */}
            <div className="card-grid-2">
              {a.key_concepts.map((c, i) => (
                <div key={i} className="glass-card p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}>
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{c.term}</p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{c.definition}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══ MATH ══ */}
        {activeSection === 'math' && (
          <div className="animate-fade-up max-w-3xl mx-auto">
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>Math Made Simple</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Every equation, explained in plain English 🎯
              </p>
            </div>

            {a.equations.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <Calculator className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--text-hint)' }} />
                <p style={{ color: 'var(--text-secondary)' }}>No equations found in this paper.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {a.equations.map((eq, i) => (
                  <div key={i} className="glass-card overflow-hidden">
                    {/* Equation */}
                    <div className="p-5 border-b border-[var(--border-subtle)]">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="section-label">Equation {i + 1}</span>
                      </div>
                      <div className="math-block">${eq.latex}$</div>
                    </div>

                    {/* Translation toggle */}
                    <div className="p-4">
                      <button
                        onClick={() => setExpandedEq(expandedEq === i ? null : i)}
                        className="flex items-center gap-2 w-full text-left btn-ghost text-sm"
                        style={{ padding: '6px 10px', borderRadius: '8px' }}
                      >
                        <span className="text-base">💬</span>
                        <span style={{ color: 'var(--text-secondary)' }}>Plain English Explanation</span>
                        {expandedEq === i
                          ? <ChevronUp className="w-4 h-4 ml-auto" style={{ color: 'var(--text-muted)' }} />
                          : <ChevronDown className="w-4 h-4 ml-auto" style={{ color: 'var(--text-muted)' }} />}
                      </button>
                      {expandedEq === i && (
                        <div className="translation-block mt-3 animate-fade-up">
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {eq.human_translation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ MIND MAP ══ */}
        {activeSection === 'mindmap' && (
          <div className="animate-fade-up">
            <div className="mb-5">
              <h2 className="text-lg font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>Concept Mind Map</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Interactive knowledge graph — drag to pan, scroll to zoom
              </p>
            </div>
            <div className="glass-card overflow-hidden"
              style={{ height: 'clamp(400px, 65vh, 680px)', borderRadius: '16px' }}>
              <MindMapView mindMap={a.mind_map} />
            </div>
            <p className="text-xs text-center mt-3" style={{ color: 'var(--text-muted)' }}>
              Use the mini-map (bottom-right) to navigate · Controls (bottom-left) to zoom
            </p>
          </div>
        )}

        {/* ══ LEARNING CARDS ══ */}
        {activeSection === 'cards' && (
          <div className="animate-fade-up max-w-4xl mx-auto">
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>Learning Cards</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Bite-sized summaries of the most important ideas
              </p>
            </div>
            <div className="card-grid-3">
              {a.learning_cards.map((card, i) => {
                const Icon = CARD_ICONS[card.type] || Lightbulb
                return (
                  <div key={i} className={`glass-card lcard ${CARD_CLASSES[card.type] || ''} p-5 animate-fade-up`}
                    style={{ animationDelay: `${i * 0.07}s` }}>
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-4 h-4 lcard-type" />
                      <span className="section-label lcard-type">{card.type}</span>
                    </div>
                    <h3 className="font-bold text-sm leading-snug mb-2"
                      style={{ color: 'var(--text-primary)' }}>{card.title}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{card.content}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ══ PDF PREVIEW ══ */}
        {activeSection === 'preview' && paper?.fileUrl && (
          <div className="animate-fade-up">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold mb-0.5" style={{ color: 'var(--text-primary)' }}>PDF Preview</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Original source document</p>
              </div>
              <a href={paper.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
                <ExternalLink className="w-3.5 h-3.5" /> Open in new tab
              </a>
            </div>
            <div className="glass-card overflow-hidden" style={{ borderRadius: '16px' }}>
              <iframe
                src={paper.fileUrl}
                className="w-full"
                style={{ height: 'clamp(500px, 75vh, 900px)' }}
                title="Paper PDF Preview"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

/* ── Helpers ── */
function FullPageLoader() {
  return (
    <div className="page-bg min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mx-auto mb-3" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading paper…</p>
      </div>
    </div>
  )
}

function FullPageError({ msg, onBack }: { msg: string; onBack: () => void }) {
  return (
    <div className="page-bg min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-8 max-w-md w-full text-center">
        <AlertCircle className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--danger)' }} />
        <h2 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Could not load paper</h2>
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{msg}</p>
        <button onClick={onBack} className="btn-primary">
          <ArrowLeft className="w-4 h-4" /> Go back
        </button>
      </div>
    </div>
  )
}
