import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, ChevronRight, Loader2, Database } from 'lucide-react'
import { api } from '@/lib/api'

const QUICK = [
  'Which critical tickets remain unresolved?',
  'Which department has the highest workload?',
  'Which requests are approaching SLA breach?',
  'What happened in the last 24 hours?',
  'What are the most common issue categories?',
  'Who has the highest pending workload?',
]

interface Msg { role: 'user' | 'assistant'; content: string; tools?: any[]; source?: string }

function NexusAvatar() {
  return (
    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-primary-sm">
      <Sparkles className="w-4 h-4 text-white" />
    </div>
  )
}

export default function AskNexus() {
  const [msgs,    setMsgs]    = useState<Msg[]>([{
    role: 'assistant',
    content: "Hello. I'm **NexusOps BI** — your enterprise intelligence assistant.\n\nI answer questions about support operations, ticket status, SLA compliance, team workload and incident trends using **live database queries**. Every answer is backed by real data.\n\nWhat would you like to know?",
  }])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  const send = async (q?: string) => {
    const question = (q ?? input).trim()
    if (!question || loading) return
    setInput('')
    setMsgs(prev => [...prev, { role: 'user', content: question }])
    setLoading(true)
    try {
      const res = await api.askNexus(question)
      setMsgs(prev => [...prev, {
        role: 'assistant', content: res.answer || 'No data available.',
        tools: res.tool_calls, source: res.source,
      }])
    } catch {
      setMsgs(prev => [...prev, { role: 'assistant', content: 'An error occurred. Please try again.' }])
    } finally { setLoading(false); inputRef.current?.focus() }
  }

  function renderContent(text: string) {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      return <p key={i} className={`${i > 0 ? 'mt-1.5' : ''} leading-relaxed`} dangerouslySetInnerHTML={{ __html: bold || '&nbsp;' }} />
    })
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-4xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex-shrink-0 mb-5">
        <div className="flex items-center gap-3 mb-1">
          <NexusAvatar />
          <div>
            <h2 className="text-xl font-bold text-ink">Ask Nexus</h2>
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Database className="w-3 h-3" />
              Connected to live database · Claude-powered analysis
            </div>
          </div>
        </div>
      </div>

      {/* Quick questions — only shown at start */}
      {msgs.length <= 1 && (
        <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="section-label">Suggested Questions</div>
          <div className="grid grid-cols-2 gap-2">
            {QUICK.map(q => (
              <button key={q} onClick={() => send(q)}
                className="text-left p-3.5 rounded-xl border border-line bg-canvas hover:border-primary/40 hover:bg-primary-50/40 transition-all group flex items-start gap-2.5">
                <ChevronRight className="w-3.5 h-3.5 text-ink-muted mt-0.5 group-hover:text-primary transition-colors flex-shrink-0" />
                <span className="text-sm text-ink-secondary group-hover:text-ink transition-colors">{q}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-5 pb-2">
        {msgs.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && <NexusAvatar />}

            <div className={`max-w-2xl rounded-2xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-primary text-white rounded-tr-sm'
                : 'bg-canvas border border-line rounded-tl-sm shadow-xs'
            }`}>
              <div className={`text-sm ${msg.role === 'user' ? 'text-white' : 'text-ink-secondary'}`}>
                {renderContent(msg.content)}
              </div>

              {msg.tools && msg.tools.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {msg.tools.map((t: any, j: number) => (
                    <span key={j} className="text-[11px] bg-primary-50 text-primary border border-primary-200/60 px-2 py-0.5 rounded-full font-medium">
                      📊 {t.tool?.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}

              {msg.role === 'assistant' && msg.source && (
                <div className="mt-2 text-[11px] text-ink-muted flex items-center gap-1">
                  <Database className="w-2.5 h-2.5" />
                  {msg.source === 'claude' ? 'Claude AI + live data' : 'Live database query'}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-surface-raised border border-line flex items-center justify-center flex-shrink-0 text-xs font-bold text-ink-secondary">
                SM
              </div>
            )}
          </motion.div>
        ))}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 items-center">
            <NexusAvatar />
            <div className="bg-canvas border border-line rounded-2xl rounded-tl-sm px-4 py-3 shadow-xs flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
              <span className="text-sm text-ink-muted">Querying database…</span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 mt-4">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              className="input w-full pr-4 py-3 text-sm"
              placeholder="Ask about tickets, SLA compliance, team workload, incidents…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
            />
          </div>
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="btn-primary py-3 px-4 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-ink-muted mt-2 text-center">
          Answers are backed by live database queries — no fabricated statistics
        </p>
      </div>
    </div>
  )
}
