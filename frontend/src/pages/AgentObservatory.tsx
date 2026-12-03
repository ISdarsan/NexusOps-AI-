import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, Clock, CheckCircle, XCircle, RefreshCw, ShieldCheck } from 'lucide-react'
import { api } from '@/lib/api'
import { timeAgo, formatDate } from '@/lib/utils'

export default function AgentObservatory() {
  const [executions, setExecutions] = useState<any[]>([])
  const [audits, setAudits] = useState<any[]>([])
  const [tab, setTab] = useState<'executions' | 'audits'>('executions')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [exec, aud] = await Promise.all([api.agentExecutions(), api.auditDecisions()])
      setExecutions(exec)
      setAudits(aud)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const approve = async (id: string, approved: boolean) => {
    await api.approveDecision(id, approved)
    await load()
  }

  const AGENT_COLORS: Record<string, string> = {
    TriageAgent: 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20',
    InvestigationAgent: 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
    ResolutionAgent: 'text-status-low bg-status-low/10 border-status-low/20',
    SLAWatchdog: 'text-status-high bg-status-high/10 border-status-high/20',
    BusinessIntelligence: 'text-accent-violet bg-accent-violet/10 border-accent-violet/20',
    Orchestrator: 'text-text-primary bg-surface-overlay border-surface-border',
  }

  return (
    <div className="p-6 space-y-4 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Agent Observatory</h2>
          <p className="text-sm text-text-muted mt-0.5">Monitor AI agent activity and decision audit trail</p>
        </div>
        <button onClick={load} className="btn-ghost text-xs">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Executions', value: executions.length, color: 'text-accent-cyan' },
          { label: 'Completed', value: executions.filter(e => e.status === 'completed').length, color: 'text-status-low' },
          { label: 'Failed', value: executions.filter(e => e.status === 'failed').length, color: 'text-status-critical' },
          { label: 'Pending Approval', value: audits.filter(a => a.human_approved === null).length, color: 'text-status-high' },
        ].map((s) => (
          <div key={s.label} className="metric-card">
            <div className="text-xs text-text-muted">{s.label}</div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-surface-border">
        {(['executions', 'audits'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors -mb-px capitalize ${
              tab === t ? 'border-accent-cyan text-accent-cyan' : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}>
            {t === 'executions' ? 'Agent Executions' : 'Decision Audits'}
          </button>
        ))}
      </div>

      {tab === 'executions' && (
        <div className="nexus-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-border">
                {['Agent', 'Ticket', 'Status', 'Summary', 'Duration', 'Time'].map(h => (
                  <th key={h} className="px-4 py-3 text-left table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="border-b border-surface-border"><td colSpan={6} className="px-4 py-3"><div className="h-4 bg-surface-overlay rounded animate-pulse" /></td></tr>)
              ) : executions.map((e) => (
                <motion.tr key={e.id} className="table-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded border ${AGENT_COLORS[e.agent_name] ?? 'text-text-muted border-surface-border'}`}>
                      {e.agent_name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-text-muted">{e.ticket_id?.slice(0, 8) ?? '—'}</td>
                  <td className="px-4 py-3">
                    {e.status === 'completed' ? <CheckCircle className="w-4 h-4 text-status-low" /> :
                     e.status === 'failed' ? <XCircle className="w-4 h-4 text-status-critical" /> :
                     <Clock className="w-4 h-4 text-status-medium animate-pulse" />}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="text-xs text-text-secondary truncate">{e.output_summary || e.input_summary || '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted">{e.execution_time_ms ? `${e.execution_time_ms}ms` : '—'}</td>
                  <td className="px-4 py-3 text-xs text-text-muted">{timeAgo(e.created_at)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!loading && executions.length === 0 && (
            <div className="p-12 text-center text-text-muted text-sm">
              No agent executions yet. Run AI orchestration on a ticket to see agent activity.
            </div>
          )}
        </div>
      )}

      {tab === 'audits' && (
        <div className="space-y-3">
          {loading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-surface-elevated rounded-xl border border-surface-border animate-pulse" />)
          ) : audits.length === 0 ? (
            <div className="p-12 text-center text-text-muted text-sm nexus-card">
              No decision audits yet.
            </div>
          ) : audits.map((audit) => (
            <motion.div key={audit.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="nexus-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded border ${AGENT_COLORS[audit.agent_name] ?? 'text-text-muted border-surface-border'}`}>
                      {audit.agent_name}
                    </span>
                    <span className="text-xs text-text-muted">{audit.decision_type}</span>
                    {audit.confidence && (
                      <span className="text-xs text-text-muted ml-auto">Confidence: {(audit.confidence * 100).toFixed(0)}%</span>
                    )}
                  </div>
                  <div className="text-sm text-text-primary font-medium mb-1">{audit.decision}</div>
                  {(audit.evidence || []).length > 0 && (
                    <div className="text-xs text-text-muted">
                      Evidence: {audit.evidence.slice(0, 2).join(' · ')}
                    </div>
                  )}
                  <div className="text-2xs text-text-dim mt-1">{formatDate(audit.created_at)}</div>
                </div>

                {audit.human_approved === null ? (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => approve(audit.id, true)} className="text-xs px-3 py-1.5 bg-status-low/10 text-status-low border border-status-low/20 rounded-lg hover:bg-status-low/20 transition-colors">
                      Approve
                    </button>
                    <button onClick={() => approve(audit.id, false)} className="text-xs px-3 py-1.5 bg-status-critical/10 text-status-critical border border-status-critical/20 rounded-lg hover:bg-status-critical/20 transition-colors">
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className={`text-xs px-2 py-1 rounded flex-shrink-0 ${audit.human_approved ? 'bg-status-low/10 text-status-low' : 'bg-status-critical/10 text-status-critical'}`}>
                    {audit.human_approved ? '✓ Approved' : '✗ Rejected'}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
