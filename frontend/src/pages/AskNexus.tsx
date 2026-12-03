import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Send, Bot, Sparkles, ChevronRight, Loader } from 'lucide-react'
import { api } from '@/lib/api'

const QUICK_QUESTIONS = [
  'Which critical tickets remain unresolved?',
  'Which department has the highest workload?',
  'Which requests are approaching SLA breach?',
  'What happened in the last 24 hours?',
  'What are the most common issue categories?',
  'Who has the highest pending workload?',
]

interface Message {
  role: 'user' | 'assistant'
  content: string
  toolCalls?: any[]
  source?: string
}

export default function AskNexus() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello. I'm NexusOps BI — your enterprise intelligence assistant. I can answer questions about support operations, ticket status, SLA compliance, team workload and incident trends using live data from your database.\n\nWhat would you like to know?",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (question?: string) => {
    const q = question || input.trim()
    if (!q || loading) return
    setInput('')

    const userMsg: Message = { role: 'user', content: q }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const res = await api.askNexus(q)
      const assistantMsg: Message = {
        role: 'assistant',
        content: res.answer || 'I was unable to retrieve the requested data.',
        toolCalls: res.tool_calls,
        source: res.source,
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred while processing your request. Please try again.' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="p-6 max-w-4xl h-[calc(100vh-3rem)] flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-5 h-5 text-accent-cyan" />
          <h2 className="text-xl font-bold text-text-primary">Ask Nexus</h2>
          <span className="text-xs bg-accent-cyan/10 text-accent-cyan px-2 py-0.5 rounded-full border border-accent-cyan/20">BI Assistant</span>
        </div>
        <p className="text-sm text-text-muted">Ask questions about your support operations — powered by live database queries</p>
      </div>

      {/* Quick Questions */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <div className="text-xs text-text-muted mb-2 uppercase tracking-widest">Suggested Questions</div>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="text-left p-3 rounded-lg border border-surface-border bg-surface-overlay hover:border-accent-cyan/30 hover:bg-accent-cyan/5 transition-colors text-xs text-text-secondary hover:text-text-primary flex items-center gap-2"
              >
                <ChevronRight className="w-3 h-3 text-text-dim flex-shrink-0" />
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 py-2">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={`max-w-2xl ${msg.role === 'user' ? 'bg-accent-cyan/10 border-accent-cyan/20' : 'bg-surface-elevated border-surface-border'} border rounded-xl px-4 py-3`}>
              <div className={`text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'text-text-primary' : 'text-text-secondary'}`}>
                {msg.content}
              </div>

              {/* Tool calls indicator */}
              {msg.toolCalls && msg.toolCalls.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.toolCalls.map((tc: any, j: number) => (
                    <span key={j} className="text-2xs bg-accent-violet/10 text-accent-violet px-1.5 py-0.5 rounded">
                      📊 {tc.tool?.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}

              {msg.source === 'fallback' && (
                <div className="mt-1 text-2xs text-text-dim">data: live database</div>
              )}
              {msg.source === 'claude' && (
                <div className="mt-1 text-2xs text-accent-cyan/60 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> claude-haiku + live data
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center flex-shrink-0">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-surface-elevated border border-surface-border rounded-xl px-4 py-3 flex items-center gap-2">
              <Loader className="w-3.5 h-3.5 text-accent-cyan animate-spin" />
              <span className="text-sm text-text-muted">Querying database…</span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-4 flex gap-3">
        <input
          className="input-field flex-1 text-sm"
          placeholder="Ask about tickets, SLA compliance, team workload, incidents…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
          disabled={loading}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          className="btn-primary flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
