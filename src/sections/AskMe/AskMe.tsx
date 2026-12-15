import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import ReactMarkdown from 'react-markdown'
import copyData from '../../../content/about.json'
import AboutMe from './AboutMe'

type AboutCopy = {
  id: string
  heading: string
  placeholder: string
  disclaimer: string
  suggestionsLabel: string
  suggestions: string[]
  you: string
  assistant: string
  errorFallback: string
}

type Turn = { role: 'user' | 'assistant'; content: string; error?: boolean }

const copy = copyData as AboutCopy
const MAX_CHARS = 600

export default function AskMe() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const logRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  // Keep the newest text in view inside the answer area (without scrolling the page).
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [turns])

  // Grow the input with its text, up to a limit.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(48, Math.min(el.scrollHeight, 144))}px`
  }, [input])

  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  useEffect(() => () => abortRef.current?.abort(), [])

  const updateAnswer = (fn: (answer: Turn) => Turn) =>
    setTurns((prev) => {
      const next = prev.slice()
      next[next.length - 1] = fn(next[next.length - 1])
      return next
    })

  const ask = async (question: string) => {
    const q = question.trim().slice(0, MAX_CHARS)
    if (!q || loading) return
    setMenuOpen(false)
    setInput('')

    // Earlier answers give the AI context for follow-up questions.
    const history = turns.filter((t) => !t.error && t.content).map(({ role, content }) => ({ role, content }))
    setTurns((prev) => [...prev, { role: 'user', content: q }, { role: 'assistant', content: '' }])
    setLoading(true)

    const controller = new AbortController()
    abortRef.current = controller
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: [...history, { role: 'user', content: q }] }),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null)
        updateAnswer(() => ({ role: 'assistant', content: data?.error ?? copy.errorFallback, error: true }))
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.trim()) continue
          const event = JSON.parse(line) as { t: string; v?: string }
          if (event.t === 'text') updateAnswer((a) => ({ ...a, content: a.content + (event.v ?? '') }))
          else if (event.t === 'reset') updateAnswer((a) => ({ ...a, content: '' }))
          else if (event.t === 'error') updateAnswer(() => ({ role: 'assistant', content: event.v ?? copy.errorFallback, error: true }))
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        updateAnswer(() => ({ role: 'assistant', content: copy.errorFallback, error: true }))
      }
    } finally {
      // A stopped answer keeps what was written so far; an empty one is removed.
      setTurns((prev) => {
        const last = prev[prev.length - 1]
        return last?.role === 'assistant' && !last.content ? prev.slice(0, -2) : prev
      })
      setLoading(false)
      abortRef.current = null
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (loading) abortRef.current?.abort()
    else void ask(input)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void ask(input)
    }
  }

  const canSend = loading || input.trim().length > 0

  return (
    <section className="ask-section" id={copy.id} aria-labelledby="ask-title">
      <div className="ask-frame">
        <h2 id="ask-title" className="ask-heading">
          {copy.heading}
        </h2>

        <div className="ask-chat">
          <div className="ask-log" ref={logRef} aria-live="polite" aria-busy={loading}>
            {turns.map((turn, i) =>
              turn.role === 'user' ? (
                <div key={i} className="ask-q">
                  <span className="sr-only">{copy.you}: </span>
                  {turn.content}
                </div>
              ) : (
                <div key={i} className={`ask-a${turn.error ? ' ask-a--error' : ''}`}>
                  <span className="sr-only">{copy.assistant}: </span>
                  {turn.content ? (
                    <ReactMarkdown
                      components={{
                        a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
                      }}
                    >
                      {turn.content}
                    </ReactMarkdown>
                  ) : (
                    <span className="ask-typing" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
              ),
            )}
          </div>

          <form className={`ask-box${loading ? ' is-loading' : ''}`} onSubmit={onSubmit}>
            <div className="ask-glow" aria-hidden="true">
              <div className="ask-glow__clip">
                <div className="ask-glow__spin" />
              </div>
            </div>
            <div className="ask-field">
              <label htmlFor="ask-input" className="sr-only">
                {copy.placeholder}
              </label>
              <textarea
                id="ask-input"
                ref={inputRef}
                className="ask-input"
                rows={2}
                maxLength={MAX_CHARS}
                placeholder={copy.placeholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
              />

              <div className="ask-actions">
                <div className="ask-menu-anchor" ref={menuRef}>
                  <button
                    type="button"
                    className="ask-plus"
                    aria-label={copy.suggestionsLabel}
                    aria-expanded={menuOpen}
                    aria-controls="ask-suggestions"
                    onClick={() => setMenuOpen((o) => !o)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                  {menuOpen && (
                    <div id="ask-suggestions" className="ask-menu" role="menu" aria-label={copy.suggestionsLabel}>
                      <p className="ask-menu-label">{copy.suggestionsLabel}</p>
                      {copy.suggestions.map((s) => (
                        <button key={s} type="button" role="menuitem" className="ask-menu-item" onClick={() => void ask(s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className={`ask-send${loading ? ' is-loading' : ''}`}
                  aria-label={loading ? 'Stop answering' : 'Send question'}
                  disabled={!canSend}
                >
                  {loading ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="5" y="5" width="14" height="14" rx="2.5" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 19V5M6 11l6-6 6 6" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </form>

          <p className="ask-disclaimer">{copy.disclaimer}</p>
        </div>

        <AboutMe />
      </div>
    </section>
  )
}
