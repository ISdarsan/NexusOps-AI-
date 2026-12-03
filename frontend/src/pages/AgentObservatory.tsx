import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, CheckCircle2, XCircle, Clock, RefreshCw, ThumbsUp, ThumbsDown, Eye } from 'lucide-react'
import { api } from '@/lib/api'
import { timeAgo, formatDate } from '@/lib/utils'

const AGENT_STYLE: Record<string, { label: string; cls: string }> = {
  TriageAgent:            { label: 'Triage',         cls: 'agent-triage' },
  InvestigationAgent:     { label: 'Investigation',  cls: 'agent-invest' },
  ResolutionAgent:        { label: 'Resolution',     cls: 'agent-resolution' },
  SLAWatchdog:            { label: 'SLA Watchdog',   cls: 'agent-sla' },
  BusinessIntelligence:   { label: 'BI',             cls: 'agent-bi' },
}

export default function AgentObservatory() {
  const [executions, setExecutions] = useState<any[]>([])
  const [audits,     setAudits]     = useState<any[]>([])
  const [tab,        setTab]        = useState<'executions'|'audits'>('executions')
  const [loading,    setLoading]    = useState(true)
  const [expanded,   setExpanded]   = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const [exec, aud] = await Promise.all([api.agentExecutions(), api.auditDecisions()])
      setExecutions(exec)
      setAudits(aud)
    } finally { setLoading(false) }
  }

  const approve = async (id: string, approved: boolean) => {
    await api.approveDecision(id, approved)
    await load()
  }

  useEffect(() => { load() }, [])

  const stats = {
    total:     executions.length,
    completed: executions.filter(e => e.status === 'completed').length,
    failed:    executions.filter(e => e.status === 'failed').length,
    pending:   audits.filter(a => a.human_approved === null).length,
  }

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Agent Observatory</h2>
          <p className="page-desc">Monitor AI agent activity, decision audit trail and human approvals</p>
        </div>
        <button onClick={load} className="btn-outline btn-sm" disabled={loading}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Executions', value: stats.total,     color: 'text-primary' },
          { label: 'Completed',        value: stats.completed, color: 'text-success-dark' },
          { label: 'Failed',           value: stats.failed,    color: 'text-danger' },
          { label: 'Pending Approval', value: stats.pending,   color: 'text-warning-dark' },
        ].map(s => (
          <div key={s.label} className="metric-card">
            <div className="metric-label">{s.label}</div>
            <div className={`metric-value ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button className={tab === 'executions' ? 'tab-active' : 'tab'} onClick={() => setTab('executions')}>
          Agent Executions
          <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${tab === 'executions' ? 'bg-primary text-white' : 'bg-surface-raised text-ink-muted'}`}>{stats.total}</span>
        </button>
        <button className={tab === 'audits' ? 'tab-active' : 'tab'} onClick={() => setTab('audits')}>
          Decision Audits
          {stats.pending > 0 && <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full bg-warning text-white">{stats.pending}</span>}
        </button>
      </div>

      {tab === 'executions' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto" aria-busy={loading} aria-label="Agent executions">
            <table className="data-table" role="grid">
              <thead>
                <tr>
                  {['Agent','Status','Summary','Duration','Ticket','Time',''].map(h => <th key={h} scope="col">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}>
                      {[...Array(7)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}
                    </tr>
                  ))
                ) : executions.map(e => {
                  const style = AGENT_STYLE[e.agent_name]
                  return (
                    <motion.tr key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <td><span className={style?.cls ?? 'agent-badge bg-surface-raised text-ink-secondary'}>{style?.label ?? e.agent_name}</span></td>
                      <td>
                        {e.status === 'completed' ? <span className="flex items-center gap-1.5 text-success-dark text-xs font-medium"><CheckCircle2 className="w-3.5 h-3.5" />Completed</span> :
                         e.status === 'failed'    ? <span className="flex items-center gap-1.5 text-danger text-xs font-medium"><XCircle className="w-3.5 h-3.5" />Failed</span> :
                         <span className="flex items-center gap-1.5 text-warning-dark text-xs font-medium"><Clock className="w-3.5 h-3.5 animate-spin" />Running</span>}
                      </td>
                      <td className="max-w-xs">
                        <div className="text-sm text-ink-secondary truncate">{e.output_summary || e.input_summary || '—'}</div>
                        {e.error && <div className="text-xs text-danger mt-0.5 truncate">{e.error}</div>}
                      </td>
                      <td className="text-xs text-ink-muted whitespace-nowrap">{e.execution_time_ms ? `${e.execution_time_ms}ms` : '—'}</td>
                      <td className="text-xs font-mono text-ink-muted">{e.ticket_id?.slice(0,8) ?? '—'}</td>
                      <td className="text-xs text-ink-muted whitespace-nowrap">{timeAgo(e.created_at)}</td>
                      <td>
                        {e.reasoning && (
                          <button onClick={() => setExpanded(expanded === e.id ? null : e.id)} className="btn-icon-sm" title="View reasoning">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {!loading && executions.length === 0 && (
            <div className="empty-state">
              <Bot className="empty-icon" />
              <div className="empty-title">No executions yet</div>
              <div className="empty-desc">Run AI orchestration on a ticket to see agent activity here</div>
            </div>
          )}
        </div>
      )}

      {tab === 'audits' && (
        <div className="space-y-3">
          {loading ? [...Array(3)].map((_, i) => (
            <div key={i} className="card p-4"><div className="skeleton h-16 rounded" /></div>
          )) : audits.length === 0 ? (
            <div className="card empty-state py-16">
              <Bot className="empty-icon" />
              <div className="empty-title">No decision audits yet</div>
            </div>
          ) : audits.map((a, i) => {
            const style = AGENT_STYLE[a.agent_name]
            return (
              <motion.div key={a.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="card p-5">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={style?.cls ?? 'agent-badge'}>{style?.label ?? a.agent_name}</span>
                      <span className="text-xs text-ink-muted px-2 py-0.5 bg-surface-raised rounded">{a.decision_type}</span>
                      {a.confidence && (
                        <span className="text-xs text-ink-muted ml-auto">{(a.confidence * 100).toFixed(0)}% confidence</span>
                      )}
                    </div>
                    <div className="text-sm font-medium text-ink mb-1">{a.decision}</div>
                    {(a.evidence ?? []).length > 0 && (
                      <div className="text-xs text-ink-muted mt-1">
                        Evidence: {a.evidence.slice(0, 2).join(' · ')}
                      </div>
                    )}
                    <div className="text-[11px] text-ink-muted mt-2">{formatDate(a.created_at)}</div>
                  </div>

                  <div className="flex-shrink-0">
                    {a.human_approved === null ? (
                      <div className="flex gap-2" role="group" aria-label="Review decision">
                        <button
                          onClick={() => approve(a.id, true)}
                          aria-label="Approve this AI decision"
                          className="btn-sm bg-success-light text-success-dark border border-success/20 hover:bg-success/20">
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" /> Approve
                        </button>
                        <button
                          onClick={() => approve(a.id, false)}
                          aria-label="Reject this AI decision"
                          className="btn-sm bg-danger-light text-danger-dark border border-danger/20 hover:bg-danger/20">
                          <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${a.human_approved ? 'text-success-dark' : 'text-danger'}`}>
                        {a.human_approved ? <><CheckCircle2 className="w-3.5 h-3.5" /> Approved</> : <><XCircle className="w-3.5 h-3.5" /> Rejected</>}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
