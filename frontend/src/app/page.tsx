'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText, Link2, AlignLeft, Sparkles, Upload, ArrowRight,
  Brain, Zap, GitBranch, ChevronRight, Atom, Eye,
  Menu, X, CheckCircle, BarChart2, Shield,
} from 'lucide-react'

type Tab = 'text' | 'pdf' | 'url'

const features = [
  {
    icon: Brain,
    label: 'AI-Powered Summaries',
    desc: 'Gemini 1.5 Flash distills any paper into clear problem & method summaries.',
    accent: 'rgba(99,102,241,0.15)',
    iconColor: '#818cf8',
  },
  {
    icon: GitBranch,
    label: 'Interactive Mind Maps',
    desc: 'Explore the paper\'s knowledge structure through a dynamic React Flow graph.',
    accent: 'rgba(139,92,246,0.15)',
    iconColor: '#a78bfa',
  },
  {
    icon: Atom,
    label: 'Math Made Simple',
    desc: 'Every equation gets a plain-English translation — no PhD required.',
    accent: 'rgba(16,185,129,0.12)',
    iconColor: '#34d399',
  },
  {
    icon: Eye,
    label: 'Visual Concepts',
    desc: 'Key terms rendered as interactive chips with beginner-friendly definitions.',
    accent: 'rgba(245,158,11,0.12)',
    iconColor: '#fbbf24',
  },
]

const stats = [
  { value: '3', label: 'Input methods', sub: 'Text · PDF · arXiv' },
  { value: '< 60s', label: 'Avg. analysis time', sub: 'Background queue' },
  { value: '100%', label: 'Open source', sub: 'MIT license' },
]

const examplePapers = [
  { title: 'Attention Is All You Need', tag: 'Transformer · NLP', url: 'https://arxiv.org/abs/1706.03762' },
  { title: 'BERT: Bidirectional Transformers', tag: 'Pre-training · NLP', url: 'https://arxiv.org/abs/1810.04805' },
  { title: 'Denoising Diffusion Models', tag: 'Generative AI', url: 'https://arxiv.org/abs/2006.11239' },
]

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
  { href: '#examples', label: 'Examples' },
]

export default function HomePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('text')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      if (activeTab === 'pdf') {
        if (!file) { setError('Please select a PDF file first.'); setLoading(false); return }
        const form = new FormData()
        form.append('file', file)
        const res = await fetch('/api/upload', { method: 'POST', body: form })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        router.push(`/processing/${data.id}`)
      } else {
        if (activeTab === 'text' && !text.trim()) { setError('Please paste your paper text.'); setLoading(false); return }
        if (activeTab === 'url' && !url.trim()) { setError('Please enter an arXiv URL.'); setLoading(false); return }
        const body = activeTab === 'text' ? { sourceType: 'text', text } : { sourceType: 'url', url }
        const res = await fetch('/api/analyze', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        router.push(`/processing/${data.id}`)
      }
    } catch (e: any) {
      setError(e.message)
      setLoading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f?.type === 'application/pdf') setFile(f)
  }

  return (
    <div className="page-bg min-h-screen flex flex-col">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 glass border-b border-[var(--border-subtle)]">
        <div className="container-app">
          <nav className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 0 16px rgba(99,102,241,0.4)' }}>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold gradient-text">PaperLens AI</span>
            </a>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(l => (
                <a key={l.href} href={l.href} className="nav-link">{l.label}</a>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                className="btn-ghost text-sm">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
                </svg>
                GitHub
              </a>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden btn-ghost p-2"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] animate-fade-in">
            <div className="container-app py-4 flex flex-col gap-1">
              {navLinks.map(l => (
                <a key={l.href} href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="nav-link block py-2.5">
                  {l.label}
                </a>
              ))}
              <div className="divider my-2" />
              <a href="https://github.com" className="nav-link flex items-center gap-2 py-2.5">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
                </svg>
                View on GitHub
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ── */}
      <main className="flex-1">
        <section className="container-app pt-16 pb-12 md:pt-24 md:pb-16">

          {/* Badge */}
          <div className="flex justify-center mb-8 animate-fade-up">
            <span className="badge badge-indigo">
              <Sparkles className="w-3 h-3" />
              Powered by Google Gemini 1.5 Flash
            </span>
          </div>

          {/* Headline */}
          <div className="text-center mb-10 animate-fade-up delay-100">
            <h1 className="font-black tracking-tight leading-[1.1] mb-5"
              style={{ fontSize: 'clamp(2.25rem, 6vw, 4.5rem)' }}>
              Research Papers,{' '}
              <span className="gradient-text">Unlocked</span>
            </h1>
            <p className="max-w-xl mx-auto leading-relaxed"
              style={{ fontSize: 'clamp(1rem, 2vw, 1.1875rem)', color: 'var(--text-secondary)' }}>
              Paste any research paper, upload a PDF, or drop an arXiv link.
              PaperLens AI transforms it into a visual, beginner-friendly explanation in seconds.
            </p>
          </div>

          {/* ── Input Card ── */}
          <div className="max-w-2xl mx-auto animate-fade-up delay-200">
            <div className="glass-card overflow-hidden" style={{ borderRadius: '20px', boxShadow: '0 0 60px rgba(99,102,241,0.15), 0 16px 40px rgba(0,0,0,0.6)' }}>

              {/* Tabs */}
              <div className="p-3 border-b border-[var(--border-subtle)]">
                <div className="tab-pill">
                  {([
                    { id: 'text' as Tab, icon: AlignLeft, label: 'Paste Text' },
                    { id: 'pdf'  as Tab, icon: FileText,  label: 'Upload PDF' },
                    { id: 'url'  as Tab, icon: Link2,     label: 'arXiv URL'  },
                  ]).map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      onClick={() => { setActiveTab(id); setError('') }}
                      className={`tab-pill-btn ${activeTab === id ? 'tab-pill-btn-active' : ''}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input body */}
              <div className="p-4">

                {activeTab === 'text' && (
                  <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder={"Paste your research paper abstract or full text here…\n\nTip: Include the title, abstract, and key sections for best results."}
                    className="input-base resize-none leading-relaxed"
                    style={{ height: '200px', fontSize: '0.9rem' }}
                    spellCheck={false}
                  />
                )}

                {activeTab === 'pdf' && (
                  <div
                    className={`drop-zone flex flex-col items-center justify-center gap-3 ${dragOver ? 'drop-zone-hover' : file ? 'drop-zone-success' : ''}`}
                    style={{ height: '200px', padding: '24px' }}
                    onDrop={handleDrop}
                    onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onClick={() => fileRef.current?.click()}
                  >
                    <input ref={fileRef} type="file" accept=".pdf" className="hidden"
                      onChange={e => setFile(e.target.files?.[0] || null)} />

                    {file ? (
                      <>
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                          style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-sm" style={{ color: '#6ee7b7' }}>{file.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze
                          </p>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); setFile(null) }}
                          className="text-xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Remove file
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                          style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
                          <Upload className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                            {dragOver ? 'Drop to upload' : 'Drop your PDF here'}
                          </p>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                            or <span style={{ color: '#818cf8' }}>click to browse</span> · PDF only, max 50 MB
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {activeTab === 'url' && (
                  <div style={{ height: '200px' }} className="flex flex-col justify-center gap-4">
                    <div>
                      <label className="section-label block mb-2">arXiv URL</label>
                      <div className="elevated flex items-center gap-2.5 rounded-xl px-3.5 py-3"
                        style={{ border: '1px solid var(--border-default)' }}>
                        <Link2 className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <input
                          value={url}
                          onChange={e => setUrl(e.target.value)}
                          placeholder="https://arxiv.org/abs/1706.03762"
                          className="input-base text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <p className="section-label mb-2">Quick examples</p>
                      <div className="flex flex-wrap gap-2">
                        {examplePapers.map(p => (
                          <button
                            key={p.url}
                            onClick={() => setUrl(p.url)}
                            className="chip text-xs"
                          >
                            {p.tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer bar */}
              <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 justify-between"
                style={{ background: 'rgba(10,12,18,0.4)' }}>
                <div className="flex-1 min-w-0">
                  {error ? (
                    <p className="text-sm flex items-center gap-1.5" style={{ color: '#fda4af' }}>
                      <span style={{ fontSize: '1rem' }}>⚠</span>
                      {error}
                    </p>
                  ) : (
                    <p className="text-xs" style={{ color: 'var(--text-hint)' }}>
                      Analysis runs in the background and takes ~30–60 seconds
                    </p>
                  )}
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary shrink-0"
                  style={{ padding: '10px 22px' }}
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Analyze Paper
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-6 animate-fade-up delay-300">
            {[
              { icon: Shield, text: 'No account required' },
              { icon: BarChart2, text: 'Powered by Gemini 1.5 Flash' },
              { icon: CheckCircle, text: 'Open source & free' },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 text-xs"
                style={{ color: 'var(--text-muted)' }}>
                <Icon className="w-3.5 h-3.5" />
                {text}
              </span>
            ))}
          </div>
        </section>

        {/* ── Stats bar ── */}
        <section className="border-y border-[var(--border-subtle)]"
          style={{ background: 'var(--bg-surface)' }}>
          <div className="container-app py-8">
            <div className="grid grid-cols-3 gap-4 divide-x divide-[var(--border-subtle)]">
              {stats.map(s => (
                <div key={s.label} className="text-center px-4">
                  <p className="font-black gradient-text" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)' }}>
                    {s.value}
                  </p>
                  <p className="font-medium text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>{s.label}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="container-app py-16 md:py-20">
          <div className="text-center mb-12">
            <p className="section-label mb-3">Features</p>
            <h2 className="font-bold" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', color: 'var(--text-primary)' }}>
              Everything you need to understand any paper
            </h2>
          </div>
          <div className="card-grid-4">
            {features.map(({ icon: Icon, label, desc, accent, iconColor }, i) => (
              <div key={label} className={`glass-card p-5 animate-fade-up delay-${i * 100 + 100}`}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: accent, border: `1px solid ${iconColor}30` }}>
                  <Icon className="w-5 h-5" style={{ color: iconColor }} />
                </div>
                <h3 className="font-semibold mb-1.5 text-sm" style={{ color: 'var(--text-primary)' }}>{label}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section id="how" className="border-y border-[var(--border-subtle)]"
          style={{ background: 'var(--bg-surface)' }}>
          <div className="container-app py-16 md:py-20">
            <div className="text-center mb-12">
              <p className="section-label mb-3">How it works</p>
              <h2 className="font-bold" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', color: 'var(--text-primary)' }}>
                From paper to insights in three steps
              </h2>
            </div>
            <div className="max-w-2xl mx-auto space-y-4">
              {[
                { step: '01', title: 'Submit your paper', desc: 'Paste text, upload a PDF, or provide an arXiv abstract URL.' },
                { step: '02', title: 'AI analyzes the content', desc: 'Gemini reads the paper, identifies key ideas, equations, and section structure.' },
                { step: '03', title: 'Explore visual explanations', desc: 'Browse interactive mind maps, concept chips, math translations, and learning cards.' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="glass-card p-5 flex items-start gap-5">
                  <span className="shrink-0 font-black text-lg gradient-text leading-none mt-0.5">{step}</span>
                  <div>
                    <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Example papers ── */}
        <section id="examples" className="container-app py-16 md:py-20">
          <div className="text-center mb-10">
            <p className="section-label mb-3">Examples</p>
            <h2 className="font-bold mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', color: 'var(--text-primary)' }}>
              Try it with famous papers
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              One click to pre-fill the arXiv URL — then hit Analyze
            </p>
          </div>
          <div className="card-grid-3 max-w-3xl mx-auto">
            {examplePapers.map((p, i) => (
              <button
                key={p.url}
                onClick={() => { setActiveTab('url'); setUrl(p.url); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className={`glass-card p-5 text-left flex items-start gap-4 w-full animate-fade-up delay-${i * 100 + 100}`}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <FileText className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm leading-snug mb-1" style={{ color: 'var(--text-primary)' }}>{p.title}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.tag}</p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[var(--border-subtle)]" style={{ background: 'var(--bg-surface)' }}>
        <div className="container-app py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                <Sparkles className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-semibold gradient-text">PaperLens AI</span>
            </div>
            <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
              Built with Next.js 15, FastAPI & Google Gemini · Open source under MIT
            </p>
            <div className="flex items-center gap-4">
              <a href="https://github.com" className="text-xs nav-link">GitHub</a>
              <a href="#features" className="text-xs nav-link">Docs</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
