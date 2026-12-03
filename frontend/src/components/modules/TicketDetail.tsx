import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Bot, User, Clock, ChevronRight, MessageSquare, History, Cpu, Send, CheckCircle2, AlertCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { priorityBadge, statusPill, slaChipClass, timeAgo, formatDate } from '@/lib/utils'

const STATUSES = ['NEW','TRIAGED','ASSIGNED','IN_PROGRESS','WAITING','RESOLVED','CLOSED']

function Field({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="text-sm font-medium text-ink">{value ?? '—'}</div>
    </div>
  )
}

function AgentSection({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const cls: Record<string, string> = {
    primary:  'bg-primary-50 border-primary-200/60 text-primary',
    violet:   'bg-secondary-light border-secondary/20 text-secondary',
    sky:      'bg-accent-light border-accent/20 text-accent',
    success:  'bg-success-light border-success/20 text-success-dark',
  }
  return (
    <div className={`p-4 rounded-xl border ${cls[color]} `}>
      <div className="flex items-center gap-2 mb-3">
        <Bot className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wide">{title}</span>
      </div>
      {children}
    </div>
  )
}

export default function TicketDetail({ ticketId, onClose, onRefresh }: {
  ticketId: string; onClose: () => void; onRefresh: () => void
}) {
  const [ticket,     setTicket]     = useState<any>(null)
  const [employees,  setEmployees]  = useState<any[]>([])
  const [orchResult, setOrchResult] = useState<any>(null)
  const [orchestrating, setOrch]    = useState(false)
  const [comment,    setComment]    = useState('')
  const [posting,    setPosting]    = useState(false)
  const [tab,        setTab]        = useState<'detail'|'ai'|'history'>('detail')

  const load = async () => {
    const [t, emp] = await Promise.all([api.ticket(ticketId), api.employees()])
    setTicket(t)
    setEmployees(emp.employees ?? [])
  }

  useEffect(() => { load() }, [ticketId])

  const runOrch = async () => {
    setOrch(true); setTab('ai')
    try { const r = await api.orchestrateTicket(ticketId); setOrchResult(r); await load(); onRefresh() }
    catch (e) { console.error(e) }
    finally { setOrch(false) }
  }

  const changeStatus = async (s: string) => {
    await api.updateTicket(ticketId, { status: s })
    await load(); onRefresh()
  }

  const assign = async (eid: string) => {
    if (!eid) return
    await api.assignTicket(ticketId, eid)
    await load(); onRefresh()
  }

  const postComment = async () => {
    if (!comment.trim()) return
    setPosting(true)
    try {
      await api.addComment(ticketId, { content: comment, author_name: 'Sarah Mitchell', author_role: 'Support Manager' })
      setComment(''); await load()
    } finally { setPosting(false) }
  }

  if (!ticket) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-sm text-ink-secondary bg-canvas rounded-xl px-6 py-4 shadow-lg border border-line flex items-center gap-3">
        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        Loading ticket…
      </div>
    </motion.div>
  )

  const sla = ticket.sla_status ?? {}

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 300 }}
        className="absolute right-0 top-0 h-full w-[680px] max-w-full bg-canvas border-l border-line shadow-xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-line flex-shrink-0">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono text-xs font-semibold text-primary">{ticket.ticket_number}</span>
                {ticket.is_demo && <span className="text-[10px] bg-surface-raised text-ink-muted px-1.5 py-0.5 rounded font-medium">DEMO</span>}
                <span className={`badge ml-auto ${priorityBadge(ticket.priority)}`}>{ticket.priority}</span>
                <span className={statusPill(ticket.status)}>{ticket.status.replace('_',' ')}</span>
              </div>
              <h3 className="text-base font-semibold text-ink leading-snug">{ticket.title}</h3>
            </div>
            <button onClick={onClose} className="btn-icon flex-shrink-0 mt-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* SLA indicator */}
          {sla.status && (
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 sla-bar">
                <div
                  className={sla.status === 'breached' || sla.status === 'critical' ? 'sla-fill-critical' : sla.status === 'at_risk' ? 'sla-fill-warning' : 'sla-fill-healthy'}
                  style={{ width: `${Math.min(100, sla.percentage_elapsed ?? 0)}%` }}
                />
              </div>
              <span className={`text-xs font-semibold ${slaChipClass(sla.status)}`}>
                {sla.status === 'breached' ? '⚠ SLA Breached' : `${sla.hours_remaining}h remaining`}
              </span>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="tab-bar px-6 flex-shrink-0 mb-0">
          {(['detail','ai','history'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={tab === t ? 'tab-active' : 'tab'}>
              {t === 'detail' ? 'Details' : t === 'ai' ? 'AI Analysis' : 'History'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'detail' && (
            <div className="p-6 space-y-6">
              {/* Description */}
              <div>
                <div className="label">Description</div>
                <p className="text-sm text-ink-secondary leading-relaxed bg-page rounded-lg p-3 border border-line">{ticket.description}</p>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <Field label="Department"    value={ticket.department?.name} />
                <Field label="Requester"     value={ticket.requester_name} />
                <Field label="Category"      value={ticket.category} />
                <Field label="Affected Users" value={ticket.affected_users} />
                <Field label="Business Impact" value={`${ticket.business_impact}/5`} />
                <Field label="Urgency"        value={`${ticket.urgency}/5`} />
                <Field label="Priority Score" value={`${ticket.priority_score?.toFixed(0)}/100`} />
                <Field label="Created"        value={formatDate(ticket.created_at)} />
              </div>

              {/* ML Tag */}
              {ticket.ml_category && (
                <div className="flex items-center gap-2 p-3 bg-secondary-light rounded-lg border border-secondary/20">
                  <Cpu className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                  <div className="text-xs text-secondary-900">
                    ML Classification: <strong>{ticket.ml_category}</strong>
                    {ticket.ml_confidence && <span className="text-secondary/70 ml-1">({(ticket.ml_confidence * 100).toFixed(0)}% confidence)</span>}
                  </div>
                </div>
              )}

              {/* Status Controls */}
              <div>
                <div className="label">Change Status</div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <button key={s} onClick={() => changeStatus(s)}
                      className={`btn-xs transition-all ${ticket.status === s ? 'bg-primary text-white border-primary font-semibold shadow-primary-sm' : 'btn-outline'}`}>
                      {s.replace('_',' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Assignment */}
              <div>
                <div className="label">Assign To</div>
                {ticket.assignee && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-success-light rounded-lg border border-success/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success-dark" />
                    <span className="text-xs text-success-dark font-medium">Assigned to {ticket.assignee.name}</span>
                  </div>
                )}
                <select className="select text-sm" onChange={e => assign(e.target.value)} defaultValue="">
                  <option value="">Select employee to assign…</option>
                  {employees.filter((e: any) => e.is_available).map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.department ?? 'N/A'} ({emp.active_tickets}/{emp.max_concurrent} tickets)
                    </option>
                  ))}
                </select>
              </div>

              {/* Comments */}
              <div>
                <div className="label">Comments ({ticket.comment_count ?? 0})</div>
                <div className="space-y-3 mb-3 max-h-56 overflow-y-auto">
                  {(ticket.comments ?? []).map((c: any) => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-surface-raised border border-line flex items-center justify-center flex-shrink-0 text-xs font-semibold text-ink-secondary">
                        {c.author_name.charAt(0)}
                      </div>
                      <div className="flex-1 bg-page rounded-lg p-3 border border-line">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-ink">{c.author_name}</span>
                          <span className="text-[10px] text-ink-muted">{timeAgo(c.created_at)}</span>
                        </div>
                        <p className="text-sm text-ink-secondary leading-relaxed">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    className="input text-sm flex-1"
                    placeholder="Add a comment…"
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && postComment()}
                    disabled={posting}
                  />
                  <button className="btn-primary" onClick={postComment} disabled={posting || !comment.trim()}>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Orchestrate CTA */}
              <button onClick={runOrch} disabled={orchestrating} className="btn-primary w-full justify-center py-3">
                <Bot className={`w-4 h-4 ${orchestrating ? 'animate-spin' : ''}`} />
                {orchestrating ? 'Running AI Orchestration…' : 'Run AI Orchestration'}
              </button>
            </div>
          )}

          {tab === 'ai' && (
            <div className="p-6 space-y-4">
              {orchestrating && (
                <div className="p-4 bg-primary-50 border border-primary-200 rounded-xl flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-primary">Agents Running</div>
                    <div className="text-xs text-primary-600 mt-0.5">Triage → Investigation → Resolution…</div>
                  </div>
                </div>
              )}

              {!orchResult && !orchestrating && (
                <div className="empty-state">
                  <Bot className="empty-icon" />
                  <div className="empty-title">No AI analysis yet</div>
                  <div className="empty-desc">Run orchestration to get triage, investigation and resolution recommendations</div>
                  <button onClick={runOrch} className="btn-primary mt-5">
                    <Bot className="w-4 h-4" /> Run Orchestration
                  </button>
                </div>
              )}

              {orchResult && !orchestrating && (
                <div className="space-y-4 animate-fade-in">
                  {orchResult.triage && (
                    <AgentSection title="Triage Agent" color="primary">
                      <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                        {[['Category', orchResult.triage.category], ['Urgency', `${orchResult.triage.urgency}/5`], ['Impact', `${orchResult.triage.business_impact}/5`], ['Recommended', orchResult.triage.recommended_priority]].map(([k, v]) => (
                          <div key={k}><span className="text-primary/60">{k}:</span> <strong className="text-ink">{v}</strong></div>
                        ))}
                      </div>
                      {orchResult.triage.reasoning && <p className="text-xs text-ink-secondary leading-relaxed">{orchResult.triage.reasoning}</p>}
                    </AgentSection>
                  )}

                  {orchResult.priority && (
                    <AgentSection title="Priority Engine" color="violet">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="text-3xl font-bold text-secondary">{orchResult.priority.score}</div>
                        <div>
                          <div className="text-sm font-semibold text-ink">{orchResult.priority.category}</div>
                          <div className="text-xs text-ink-muted">Priority Score /100</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {(orchResult.priority.factors ?? []).map((f: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <span className="text-ink-muted w-32 truncate">{f.name}</span>
                            <div className="flex-1 bg-line rounded-full h-1.5">
                              <div className="bg-secondary h-1.5 rounded-full" style={{ width: `${Math.min(100, (f.contribution / 25) * 100)}%` }} />
                            </div>
                            <span className="text-secondary font-semibold w-6 text-right">{f.contribution}</span>
                          </div>
                        ))}
                      </div>
                      {orchResult.priority.explanation && (
                        <p className="text-xs text-ink-secondary leading-relaxed mt-3 pt-3 border-t border-secondary/20">{orchResult.priority.explanation}</p>
                      )}
                    </AgentSection>
                  )}

                  {orchResult.investigation && (
                    <AgentSection title="Investigation Agent" color="sky">
                      <p className="text-xs text-ink-secondary mb-3 leading-relaxed">{orchResult.investigation.investigation_summary}</p>
                      {(orchResult.investigation.possible_causes ?? []).length > 0 && (
                        <div>
                          <div className="text-xs font-semibold text-ink-secondary mb-2">Possible Causes</div>
                          <ul className="space-y-1">
                            {orchResult.investigation.possible_causes.slice(0, 4).map((c: string, i: number) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-ink-secondary">
                                <ChevronRight className="w-3 h-3 text-accent mt-0.5 flex-shrink-0" /> {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </AgentSection>
                  )}

                  {orchResult.resolution && (
                    <AgentSection title="Resolution Agent" color="success">
                      <div className="flex items-center gap-3 mb-3 text-xs">
                        <Clock className="w-3.5 h-3.5 text-success-dark" />
                        <span className="text-success-dark font-medium">Est: {orchResult.resolution.estimated_resolution_time}</span>
                        {orchResult.resolution.requires_approval && (
                          <span className="ml-auto px-2 py-0.5 bg-warning-light text-warning-dark rounded font-semibold">Needs Approval</span>
                        )}
                      </div>
                      <ol className="space-y-2">
                        {(orchResult.resolution.resolution_steps ?? []).map((s: string, i: number) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs text-ink-secondary">
                            <span className="w-5 h-5 rounded-full bg-success/15 text-success-dark flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                            <span className="leading-relaxed">{s}</span>
                          </li>
                        ))}
                      </ol>
                    </AgentSection>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="p-6 space-y-2">
              {(ticket.history ?? []).slice().reverse().map((h: any) => (
                <div key={h.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-primary-200 flex-shrink-0 mt-1.5" />
                    <div className="w-px flex-1 bg-line mt-1" />
                  </div>
                  <div className="pb-4 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-ink capitalize">{h.action.replace('_',' ')}</span>
                      <span className="text-[10px] text-ink-muted ml-auto">{formatDate(h.created_at)}</span>
                    </div>
                    {h.old_value && h.new_value && (
                      <span className="text-xs text-ink-secondary">
                        <span className="text-ink-muted line-through">{h.old_value}</span>
                        <span className="mx-1.5">→</span>
                        <span className="font-medium">{h.new_value}</span>
                      </span>
                    )}
                    {!h.old_value && h.new_value && <span className="text-xs text-ink-secondary">{h.new_value}</span>}
                    <div className="text-[10px] text-ink-muted mt-0.5">by {h.changed_by}</div>
                  </div>
                </div>
              ))}
              {(ticket.history ?? []).length === 0 && (
                <div className="empty-state"><History className="empty-icon" /><div className="empty-title">No history yet</div></div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
