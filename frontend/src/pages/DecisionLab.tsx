import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { TestTube2, ThumbsUp, ThumbsDown, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'

const AGENT_STYLE: Record<string, { label: string; cls: string }> = {
  TriageAgent:          { label: 'Triage',         cls: 'agent-triage' },
  InvestigationAgent:   { label: 'Investigation',  cls: 'agent-invest' },
  ResolutionAgent:      { label: 'Resolution',     cls: 'agent-resolution' },
}

export default function DecisionLab() {
  const [audits,  setAudits]  = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState<'all'|'pending'|'approved'|'rejected'>('all')

  const load = async () => {
    setLoading(true)
    try { setAudits(await api.auditDecisions()) } finally { setLoading(false) }
  }

  const approve = async (id: string, approved: boolean) => {
    await api.approveDecision(id, approved)
    await load()
  }

  useEffect(() => { load() }, [])

  const filtered = audits.filter(a => {
    if (filter === 'pending')  return a.human_approved === null
    if (filter === 'approved') return a.human_approved === true
    if (filter === 'rejected') return a.human_approved === false
    return true
  })

  const stats = {
    total:    audits.length,
    pending:  audits.filter(a => a.human_approved === null).length,
    approved: audits.filter(a => a.human_approved === true).length,
    rejected: audits.filter(a => a.human_approved === false).length,
  }

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Decision Lab</h2>
          <p className="page-desc">Review AI recommendations, approve or reject decisions with full audit trail</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Decisions', value: stats.total,    color: 'text-primary',     filter: 'all'      },
          { label: 'Pending Review',  value: stats.pending,  color: 'text-warning-dark', filter: 'pending'  },
          { label: 'Approved',        value: stats.approved, color: 'text-success-dark', filter: 'approved' },
          { label: 'Rejected',        value: stats.rejected, color: 'text-danger',       filter: 'rejected' },
        ].map(s => (
          <button key={s.label} onClick={() => setFilter(s.filter as any)}
            className={`metric-card text-left hover:border-primary/40 transition-all ${filter === s.filter ? 'border-primary/40 bg-primary-50/40' : ''}`}>
            <div className="metric-label">{s.label}</div>
            <div className={`metric-value ${s.color}`}>{s.value}</div>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {loading ? [...Array(3)].map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-20 rounded" /></div>) :
        filtered.length === 0 ? (
          <div className="card empty-state py-16">
            <TestTube2 className="empty-icon" />
            <div className="empty-title">No decisions {filter !== 'all' ? `in "${filter}" state` : 'yet'}</div>
            <div className="empty-desc">Run AI orchestration on tickets to generate decisions for review</div>
          </div>
        ) : filtered.map((a, i) => {
          const style = AGENT_STYLE[a.agent_name]
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`card p-5 ${a.human_approved === null ? 'border-warning/30' : ''}`}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={style?.cls ?? 'agent-badge bg-surface-raised text-ink-secondary'}>{style?.label ?? a.agent_name}</span>
                    <span className="text-xs text-ink-muted px-2 py-0.5 bg-surface-raised rounded">{a.decision_type}</span>
                    {a.confidence && (
                      <div className="ml-auto flex items-center gap-1.5 text-xs text-ink-muted">
                        <div className="w-16 h-1 rounded-full bg-line overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${a.confidence * 100}%` }} />
                        </div>
                        {(a.confidence * 100).toFixed(0)}% confidence
                      </div>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-ink mb-2 leading-snug">{a.decision}</div>
                  {(a.evidence ?? []).length > 0 && (
                    <div className="text-xs text-ink-secondary mb-2 leading-relaxed">
                      <span className="font-medium text-ink-muted">Evidence: </span>
                      {a.evidence.slice(0, 2).join(' · ')}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <Clock className="w-3 h-3" /> {formatDate(a.created_at)}
                    {a.ticket_id && <span className="ml-2 font-mono">ticket: {a.ticket_id.slice(0,8)}</span>}
                  </div>
                </div>

                <div className="flex-shrink-0 flex flex-col items-end gap-2">
                  {a.human_approved === null ? (
                    <div className="flex gap-2">
                      <button onClick={() => approve(a.id, true)} className="btn bg-success-light text-success-dark border border-success/20 hover:bg-success/20 text-xs px-3 py-1.5">
                        <ThumbsUp className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => approve(a.id, false)} className="btn bg-danger-light text-danger-dark border border-danger/20 hover:bg-danger/20 text-xs px-3 py-1.5">
                        <ThumbsDown className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  ) : (
                    <span className={`flex items-center gap-1.5 text-sm font-semibold ${a.human_approved ? 'text-success-dark' : 'text-danger'}`}>
                      {a.human_approved ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {a.human_approved ? 'Approved' : 'Rejected'}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
