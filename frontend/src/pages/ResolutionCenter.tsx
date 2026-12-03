import { useEffect, useState } from 'react'
import { Wrench, Bot, CheckCircle2, ThumbsUp, ThumbsDown, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { api } from '@/lib/api'
import { priorityBadge, statusPill } from '@/lib/utils'

export default function ResolutionCenter() {
  const [tickets, setTickets] = useState<any[]>([])
  const [audits,  setAudits]  = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [a, b, aud] = await Promise.all([
        api.tickets({ status: 'IN_PROGRESS' }),
        api.tickets({ status: 'ASSIGNED' }),
        api.auditDecisions(),
      ])
      setTickets([...(a.tickets ?? []), ...(b.tickets ?? [])])
      setAudits(aud.filter((x: any) => x.decision_type === 'resolution_plan'))
    } finally { setLoading(false) }
  }

  const approve = async (id: string, approved: boolean) => {
    await api.approveDecision(id, approved)
    await load()
  }

  useEffect(() => { load() }, [])

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Resolution Center</h2>
          <p className="page-desc">AI-assisted resolution planning, knowledge base recommendations and approvals</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Active Work Items */}
        <div className="col-span-2 card overflow-hidden">
          <div className="card-header">
            <span className="card-title">Active Work Items</span>
            <span className="text-xs text-ink-muted">{tickets.length} tickets</span>
          </div>
          <div className="divide-y divide-line/60 max-h-[600px] overflow-y-auto">
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="p-4"><div className="skeleton h-16 rounded" /></div>) :
            tickets.length === 0 ? (
              <div className="empty-state"><Wrench className="empty-icon" /><div className="empty-title">No active tickets</div></div>
            ) : tickets.map(t => (
              <div key={t.id} className="p-4 hover:bg-surface-raised transition-colors">
                <div className="flex items-start gap-2 mb-2">
                  <span className="font-mono text-xs text-primary font-medium">{t.ticket_number}</span>
                  <span className={`badge ml-auto ${priorityBadge(t.priority)}`}>{t.priority}</span>
                </div>
                <div className="text-sm font-medium text-ink leading-snug mb-2">{t.title}</div>
                <div className="flex items-center gap-2">
                  <span className={statusPill(t.status)}>{t.status.replace('_',' ')}</span>
                  {t.assignee && <span className="text-xs text-ink-muted">{t.assignee.name}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Resolution Plans */}
        <div className="col-span-3 space-y-4">
          <div className="card-title">AI Resolution Plans</div>
          {loading ? [...Array(2)].map((_, i) => (
            <div key={i} className="card p-4"><div className="skeleton h-24 rounded" /></div>
          )) : audits.length === 0 ? (
            <div className="card empty-state py-16">
              <Bot className="empty-icon" />
              <div className="empty-title">No resolution plans yet</div>
              <div className="empty-desc">Run AI orchestration on a ticket to generate resolution recommendations</div>
            </div>
          ) : audits.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="agent-resolution">Resolution Agent</span>
                  <span className="text-xs text-ink-muted px-2 py-0.5 bg-surface-raised rounded">{a.decision_type}</span>
                  {a.confidence && <span className="text-xs text-ink-muted ml-auto">{(a.confidence * 100).toFixed(0)}% confidence</span>}
                </div>
                <div className="flex-shrink-0">
                  {a.human_approved === null ? (
                    <div className="flex gap-2">
                      <button onClick={() => approve(a.id, true)} className="btn-sm bg-success-light text-success-dark border border-success/20 hover:bg-success/20">
                        <ThumbsUp className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => approve(a.id, false)} className="btn-sm bg-danger-light text-danger-dark border border-danger/20 hover:bg-danger/20">
                        <ThumbsDown className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  ) : (
                    <span className={`flex items-center gap-1.5 text-xs font-medium ${a.human_approved ? 'text-success-dark' : 'text-danger'}`}>
                      <CheckCircle2 className="w-3.5 h-3.5" />{a.human_approved ? 'Approved' : 'Rejected'}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-sm font-medium text-ink mb-3">{a.decision}</div>

              {(a.evidence ?? []).length > 0 && (
                <ol className="space-y-2">
                  {a.evidence.slice(0, 5).map((step: string, j: number) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                      <span className="w-5 h-5 rounded-full bg-primary-50 text-primary flex items-center justify-center text-[11px] font-bold flex-shrink-0 mt-0.5">{j + 1}</span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
