import { useEffect, useState } from 'react'
import { Wrench, CheckCircle, Clock, Search, ChevronRight, Bot } from 'lucide-react'
import { api } from '@/lib/api'
import { priorityColor, statusColor } from '@/lib/utils'

export default function ResolutionCenter() {
  const [tickets, setTickets] = useState<any[]>([])
  const [audits, setAudits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.tickets({ status: 'IN_PROGRESS' }),
      api.tickets({ status: 'ASSIGNED' }),
      api.auditDecisions(),
    ]).then(([inProg, assigned, aud]) => {
      setTickets([...(inProg.tickets || []), ...(assigned.tickets || [])])
      setAudits(aud.filter((a: any) => a.decision_type === 'resolution_plan'))
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      <div>
        <h2 className="text-xl font-bold text-text-primary">Resolution Center</h2>
        <p className="text-sm text-text-muted mt-0.5">AI-assisted resolution planning and knowledge base</p>
      </div>

      <div className="grid grid-cols-2 gap-4 items-start">
        {/* Active Work Items */}
        <div className="nexus-card overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-border">
            <span className="text-sm font-semibold text-text-primary">In Progress / Assigned ({tickets.length})</span>
          </div>
          <div className="divide-y divide-surface-border max-h-96 overflow-y-auto">
            {loading ? (
              [...Array(3)].map((_, i) => <div key={i} className="p-4"><div className="h-12 bg-surface-overlay rounded animate-pulse" /></div>)
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center text-text-muted text-sm">No tickets in progress</div>
            ) : tickets.map((t) => (
              <div key={t.id} className="p-4 hover:bg-surface-overlay transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-accent-cyan mb-0.5">{t.ticket_number}</div>
                    <div className="text-sm text-text-primary font-medium leading-snug">{t.title}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`priority-badge text-xs ${priorityColor(t.priority)}`}>{t.priority}</span>
                      <span className={`status-badge text-xs ${statusColor(t.status)}`}>{t.status}</span>
                    </div>
                  </div>
                  <button
                    onClick={async () => { await api.orchestrateTicket(t.id) }}
                    className="btn-ghost text-xs flex-shrink-0"
                  >
                    <Bot className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resolution Plans */}
        <div className="nexus-card overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-border">
            <span className="text-sm font-semibold text-text-primary">AI Resolution Plans</span>
          </div>
          <div className="divide-y divide-surface-border max-h-96 overflow-y-auto">
            {audits.length === 0 ? (
              <div className="p-8 text-center text-text-muted text-sm">No resolution plans yet. Run AI orchestration on a ticket.</div>
            ) : audits.map((a: any) => (
              <div key={a.id} className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="w-3.5 h-3.5 text-status-low" />
                  <span className="text-xs text-text-muted">{a.decision_type}</span>
                  {a.human_approved === null && (
                    <span className="ml-auto text-xs bg-status-high/10 text-status-high px-1.5 py-0.5 rounded">Needs Approval</span>
                  )}
                  {a.human_approved === true && (
                    <span className="ml-auto text-xs bg-status-low/10 text-status-low px-1.5 py-0.5 rounded flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Approved
                    </span>
                  )}
                </div>
                <div className="text-sm text-text-secondary">{a.decision}</div>
                {a.evidence?.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {a.evidence.slice(0, 3).map((step: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-text-muted">
                        <span className="text-accent-cyan">{i + 1}.</span> {step}
                      </li>
                    ))}
                  </ul>
                )}
                {a.human_approved === null && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={async () => { await api.approveDecision(a.id, true) }} className="text-xs px-3 py-1.5 bg-status-low/10 text-status-low border border-status-low/20 rounded-lg">
                      Approve & Execute
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
