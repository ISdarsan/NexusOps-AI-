import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Bot, User, Clock, AlertTriangle, CheckCircle, MessageSquare, Zap, ChevronRight } from 'lucide-react'
import { api } from '@/lib/api'
import { priorityColor, statusColor, slaStatusColor, timeAgo, formatDate } from '@/lib/utils'

const STATUSES = ['NEW', 'TRIAGED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED']

export default function TicketDetail({ ticketId, onClose, onRefresh }: {
  ticketId: string; onClose: () => void; onRefresh: () => void
}) {
  const [ticket, setTicket] = useState<any>(null)
  const [employees, setEmployees] = useState<any[]>([])
  const [orchResult, setOrchResult] = useState<any>(null)
  const [orchestrating, setOrchestrating] = useState(false)
  const [comment, setComment] = useState('')
  const [tab, setTab] = useState<'detail' | 'ai' | 'history'>('detail')

  const load = async () => {
    const [t, emp] = await Promise.all([api.ticket(ticketId), api.employees()])
    setTicket(t)
    setEmployees(emp.employees || [])
  }

  useEffect(() => { load() }, [ticketId])

  const handleOrchestrate = async () => {
    setOrchestrating(true)
    setTab('ai')
    try {
      const r = await api.orchestrateTicket(ticketId)
      setOrchResult(r)
      await load()
      onRefresh()
    } catch (e) { console.error(e) }
    finally { setOrchestrating(false) }
  }

  const handleStatusChange = async (status: string) => {
    await api.updateTicket(ticketId, { status })
    await load(); onRefresh()
  }

  const handleAssign = async (employeeId: string) => {
    await api.assignTicket(ticketId, employeeId)
    await load(); onRefresh()
  }

  const handleComment = async () => {
    if (!comment.trim()) return
    await api.addComment(ticketId, { content: comment, author_name: 'Manager', author_role: 'Support Manager' })
    setComment('')
    await load()
  }

  if (!ticket) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
      <div className="text-text-muted text-sm">Loading…</div>
    </motion.div>
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-50 flex justify-end"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="w-[680px] bg-surface-elevated border-l border-surface-border h-full overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-surface-border flex items-start justify-between sticky top-0 bg-surface-elevated z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-accent-cyan">{ticket.ticket_number}</span>
              {ticket.is_demo && <span className="text-2xs bg-accent-violet/10 text-accent-violet px-1.5 py-0.5 rounded">DEMO</span>}
            </div>
            <h3 className="text-base font-semibold text-text-primary leading-snug">{ticket.title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-surface-overlay rounded-lg ml-4 flex-shrink-0">
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* Priority / Status Row */}
        <div className="px-6 py-3 border-b border-surface-border flex items-center gap-3 flex-wrap">
          <span className={`priority-badge ${priorityColor(ticket.priority)}`}>{ticket.priority}</span>
          <span className={`status-badge ${statusColor(ticket.status)}`}>{ticket.status.replace('_', ' ')}</span>
          {ticket.sla_status?.status && (
            <span className={`text-xs font-medium ${slaStatusColor(ticket.sla_status.status)}`}>
              {ticket.sla_status.status === 'breached' ? '⚠ SLA BREACHED' : `SLA: ${ticket.sla_status.hours_remaining}h remaining`}
            </span>
          )}
          <span className="text-xs text-text-muted ml-auto">Score: {ticket.priority_score?.toFixed(0)}/100</span>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 flex gap-4 border-b border-surface-border">
          {(['detail', 'ai', 'history'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors -mb-px capitalize ${
                tab === t ? 'border-accent-cyan text-accent-cyan' : 'border-transparent text-text-muted hover:text-text-secondary'
              }`}
            >
              {t === 'ai' ? 'AI Analysis' : t}
            </button>
          ))}
        </div>

        <div className="flex-1 p-6 space-y-6">
          {tab === 'detail' && (
            <>
              {/* Description */}
              <div>
                <div className="text-xs text-text-muted mb-2 uppercase tracking-widest">Description</div>
                <p className="text-sm text-text-secondary leading-relaxed bg-surface-overlay p-3 rounded-lg">{ticket.description}</p>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Department" value={ticket.department?.name || '—'} />
                <Field label="Requester" value={ticket.requester_name} />
                <Field label="Category" value={ticket.category || '—'} />
                <Field label="Affected Users" value={ticket.affected_users} />
                <Field label="Business Impact" value={`${ticket.business_impact}/5`} />
                <Field label="Urgency" value={`${ticket.urgency}/5`} />
                <Field label="Created" value={formatDate(ticket.created_at)} />
                {ticket.resolved_at && <Field label="Resolved" value={formatDate(ticket.resolved_at)} />}
              </div>

              {/* ML Classification */}
              {ticket.ml_category && (
                <div className="p-3 bg-accent-violet/5 border border-accent-violet/20 rounded-lg">
                  <div className="text-xs text-accent-violet font-medium mb-1">ML Classification</div>
                  <div className="text-sm text-text-secondary">
                    Category: <span className="text-text-primary font-medium">{ticket.ml_category}</span>
                    {ticket.ml_confidence && <span className="ml-2 text-text-muted">({(ticket.ml_confidence * 100).toFixed(0)}% confidence)</span>}
                  </div>
                </div>
              )}

              {/* Status Control */}
              <div>
                <div className="text-xs text-text-muted mb-2 uppercase tracking-widest">Change Status</div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <button key={s}
                      onClick={() => handleStatusChange(s)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        ticket.status === s
                          ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan'
                          : 'bg-surface-base border-surface-border text-text-muted hover:border-surface-overlay hover:text-text-secondary'
                      }`}
                    >
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Assignment */}
              <div>
                <div className="text-xs text-text-muted mb-2 uppercase tracking-widest">Assign To</div>
                {ticket.assignee && (
                  <div className="mb-2 p-2 bg-accent-cyan/5 border border-accent-cyan/20 rounded-lg text-sm text-accent-cyan">
                    Currently: {ticket.assignee.name} ({ticket.assignee.role})
                  </div>
                )}
                <select className="select-field text-sm" onChange={(e) => e.target.value && handleAssign(e.target.value)}>
                  <option value="">Select employee…</option>
                  {employees.filter(e => e.is_available).map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.department || 'No dept'} ({emp.active_tickets}/{emp.max_concurrent} tickets)
                    </option>
                  ))}
                </select>
              </div>

              {/* Comments */}
              <div>
                <div className="text-xs text-text-muted mb-3 uppercase tracking-widest">Comments ({ticket.comment_count})</div>
                <div className="space-y-3 mb-3 max-h-48 overflow-y-auto">
                  {(ticket.comments || []).map((c: any) => (
                    <div key={c.id} className="p-3 bg-surface-overlay rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-3.5 h-3.5 text-text-muted" />
                        <span className="text-xs font-medium text-text-secondary">{c.author_name}</span>
                        <span className="text-2xs text-text-dim ml-auto">{timeAgo(c.created_at)}</span>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">{c.content}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    className="input-field text-sm flex-1"
                    placeholder="Add a comment…"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                  />
                  <button className="btn-primary" onClick={handleComment}>Post</button>
                </div>
              </div>

              {/* AI Orchestrate */}
              <button
                onClick={handleOrchestrate}
                disabled={orchestrating}
                className="btn-primary w-full justify-center"
              >
                <Bot className={`w-4 h-4 ${orchestrating ? 'animate-spin' : ''}`} />
                {orchestrating ? 'Running AI Orchestration…' : 'Run AI Orchestration'}
              </button>
            </>
          )}

          {tab === 'ai' && (
            <div className="space-y-4">
              {orchestrating && (
                <div className="flex items-center gap-3 p-4 bg-accent-cyan/5 border border-accent-cyan/20 rounded-lg">
                  <Bot className="w-5 h-5 text-accent-cyan animate-spin" />
                  <div>
                    <div className="text-sm font-medium text-text-primary">Running AI Orchestration</div>
                    <div className="text-xs text-text-muted">Triage → Investigation → Resolution…</div>
                  </div>
                </div>
              )}

              {!orchResult && !orchestrating && (
                <div className="text-center py-8">
                  <Bot className="w-8 h-8 text-text-muted mx-auto mb-3" />
                  <p className="text-sm text-text-muted">Run AI orchestration to see triage, investigation and resolution analysis.</p>
                  <button onClick={handleOrchestrate} className="btn-primary mt-4 mx-auto">
                    <Bot className="w-4 h-4" /> Run Orchestration
                  </button>
                </div>
              )}

              {orchResult && !orchestrating && (
                <div className="space-y-4">
                  {/* Triage */}
                  {orchResult.triage && (
                    <AgentCard title="Triage Agent" color="cyan">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="text-text-muted">Category:</span> <span className="text-text-primary font-medium">{orchResult.triage.category}</span></div>
                        <div><span className="text-text-muted">Urgency:</span> <span className="text-text-primary font-medium">{orchResult.triage.urgency}/5</span></div>
                        <div><span className="text-text-muted">Impact:</span> <span className="text-text-primary font-medium">{orchResult.triage.business_impact}/5</span></div>
                        <div><span className="text-text-muted">Priority:</span> <span className="text-text-primary font-medium">{orchResult.triage.recommended_priority}</span></div>
                      </div>
                      {orchResult.triage.reasoning && (
                        <p className="text-xs text-text-secondary mt-2 leading-relaxed">{orchResult.triage.reasoning}</p>
                      )}
                    </AgentCard>
                  )}

                  {/* Priority Score */}
                  {orchResult.priority && (
                    <AgentCard title="Priority Engine" color="violet">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-2xl font-bold text-accent-violet">{orchResult.priority.score}</div>
                        <div>
                          <div className="text-xs font-medium text-text-primary">{orchResult.priority.category}</div>
                          <div className="text-xs text-text-muted">Priority Score</div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        {(orchResult.priority.factors || []).map((f: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <div className="text-text-muted w-32 truncate">{f.name}</div>
                            <div className="flex-1 bg-surface-base rounded-full h-1.5">
                              <div className="bg-accent-violet h-1.5 rounded-full" style={{ width: `${(f.contribution / 25) * 100}%` }} />
                            </div>
                            <div className="text-text-secondary w-8 text-right">{f.contribution}</div>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-text-secondary mt-3 leading-relaxed">{orchResult.priority.explanation}</p>
                    </AgentCard>
                  )}

                  {/* Investigation */}
                  {orchResult.investigation && (
                    <AgentCard title="Investigation Agent" color="blue">
                      <p className="text-xs text-text-secondary mb-2">{orchResult.investigation.investigation_summary}</p>
                      {(orchResult.investigation.possible_causes || []).length > 0 && (
                        <div>
                          <div className="text-xs text-text-muted mb-1">Possible Causes:</div>
                          <ul className="space-y-1">
                            {orchResult.investigation.possible_causes.slice(0, 4).map((c: string, i: number) => (
                              <li key={i} className="text-xs text-text-secondary flex items-start gap-1.5">
                                <ChevronRight className="w-3 h-3 text-accent-blue mt-0.5 flex-shrink-0" /> {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </AgentCard>
                  )}

                  {/* Resolution */}
                  {orchResult.resolution && (
                    <AgentCard title="Resolution Agent" color="green">
                      <div className="flex items-center gap-2 mb-2 text-xs">
                        <Clock className="w-3.5 h-3.5 text-status-low" />
                        <span className="text-text-secondary">Est. resolution: {orchResult.resolution.estimated_resolution_time}</span>
                        {orchResult.resolution.requires_approval && (
                          <span className="bg-status-high/10 text-status-high px-1.5 py-0.5 rounded ml-auto">Needs Approval</span>
                        )}
                      </div>
                      {(orchResult.resolution.resolution_steps || []).map((s: string, i: number) => (
                        <div key={i} className="flex items-start gap-2 text-xs py-1 border-b border-surface-border last:border-0">
                          <span className="w-4 h-4 rounded-full bg-surface-overlay text-text-muted flex items-center justify-center text-2xs font-medium flex-shrink-0 mt-0.5">{i + 1}</span>
                          <span className="text-text-secondary leading-relaxed">{s}</span>
                        </div>
                      ))}
                    </AgentCard>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {(ticket.history || []).reverse().map((h: any) => (
                <div key={h.id} className="flex items-start gap-3 p-3 bg-surface-overlay rounded-lg">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan mt-1.5 flex-shrink-0" />
                  <div>
                    <div className="text-sm text-text-primary font-medium capitalize">{h.action.replace('_', ' ')}</div>
                    {h.old_value && h.new_value && (
                      <div className="text-xs text-text-muted">{h.old_value} → <span className="text-text-secondary">{h.new_value}</span></div>
                    )}
                    {!h.old_value && h.new_value && <div className="text-xs text-text-secondary">{h.new_value}</div>}
                    <div className="text-2xs text-text-dim mt-1">{formatDate(h.created_at)} · {h.changed_by}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

function Field({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <div className="text-xs text-text-muted mb-0.5">{label}</div>
      <div className="text-sm text-text-primary font-medium">{value ?? '—'}</div>
    </div>
  )
}

function AgentCard({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const colorMap: Record<string, string> = {
    cyan: 'text-accent-cyan border-accent-cyan/20 bg-accent-cyan/5',
    violet: 'text-accent-violet border-accent-violet/20 bg-accent-violet/5',
    blue: 'text-accent-blue border-accent-blue/20 bg-accent-blue/5',
    green: 'text-status-low border-status-low/20 bg-status-low/5',
  }
  return (
    <div className={`p-4 rounded-lg border ${colorMap[color] ?? 'border-surface-border bg-surface-overlay'}`}>
      <div className="flex items-center gap-2 mb-3">
        <Bot className={`w-3.5 h-3.5 ${colorMap[color]?.split(' ')[0]}`} />
        <span className={`text-xs font-semibold uppercase tracking-wide ${colorMap[color]?.split(' ')[0]}`}>{title}</span>
      </div>
      {children}
    </div>
  )
}
