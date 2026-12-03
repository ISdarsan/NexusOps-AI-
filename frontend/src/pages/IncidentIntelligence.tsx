import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, RefreshCw, CheckCircle, AlertTriangle, Clock, ChevronRight, X } from 'lucide-react'
import { api } from '@/lib/api'
import { timeAgo, formatDate } from '@/lib/utils'

const SEV: Record<string, string> = {
  CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low',
}
const SEV_DOT: Record<string, string> = {
  CRITICAL: 'bg-danger', HIGH: 'bg-warning', MEDIUM: 'bg-info', LOW: 'bg-success',
}

export default function IncidentIntelligence() {
  const [incidents,  setIncidents]  = useState<any[]>([])
  const [clusters,   setClusters]   = useState<any[]>([])
  const [selected,   setSelected]   = useState<string | null>(null)
  const [detail,     setDetail]     = useState<any>(null)
  const [detecting,  setDetecting]  = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [confirming, setConfirming] = useState<any>(null)

  const load = async () => {
    setLoading(true)
    try { setIncidents(await api.incidents()) } finally { setLoading(false) }
  }

  const detect = async () => {
    setDetecting(true)
    try { const r = await api.detectCorrelations(0.2); setClusters(r.clusters ?? []) }
    finally { setDetecting(false) }
  }

  const loadDetail = async (id: string) => {
    setSelected(id)
    setDetail(await api.incident(id))
  }

  const confirmIncident = async (cluster: any) => {
    setConfirming(cluster)
    try {
      await api.createIncident({
        title: `Correlated Incident — ${cluster.affected_departments.join(', ')}`,
        description: `NexusOps detected correlation between ${cluster.ticket_count} tickets across: ${cluster.affected_departments.join(', ')}`,
        severity: cluster.severity_suggestion,
        ticket_ids: cluster.ticket_ids,
      })
      setClusters(prev => prev.filter(c => c !== cluster))
      await load()
    } finally { setConfirming(null) }
  }

  useEffect(() => { load(); detect() }, [])

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Incident Intelligence</h2>
          <p className="page-desc">Swarm detection, correlation analysis and incident management</p>
        </div>
        <button onClick={detect} disabled={detecting} className="btn-outline btn-sm">
          <RefreshCw className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
          {detecting ? 'Detecting…' : 'Detect Correlations'}
        </button>
      </div>

      {/* Detected Clusters */}
      <AnimatePresence>
        {clusters.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card border-warning/40 overflow-hidden">
            <div className="px-5 py-4 bg-warning-light border-b border-warning/20 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning-dark" />
              <span className="text-sm font-semibold text-warning-dark">{clusters.length} Potential Incident{clusters.length > 1 ? 's' : ''} Detected</span>
              <span className="text-xs text-warning/70 ml-1">— NexusOps found correlated tickets</span>
            </div>
            <div className="divide-y divide-line/60">
              {clusters.map((cl, i) => (
                <div key={i} className="p-5 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-ink">{cl.ticket_count} correlated tickets</span>
                      <span className={`badge ${SEV[cl.severity_suggestion] ?? 'badge-high'}`}>{cl.severity_suggestion}</span>
                    </div>
                    <div className="text-xs text-ink-secondary mb-2">
                      Departments: {cl.affected_departments.join(', ')} · {cl.total_affected_users} users affected · {(cl.confidence * 100).toFixed(0)}% confidence
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(cl.sample_tickets ?? []).slice(0, 3).map((t: any) => (
                        <span key={t.id} className="text-[11px] bg-surface-raised border border-line px-2 py-0.5 rounded text-ink-secondary truncate max-w-[200px]">
                          {t.ticket_number}: {t.title?.slice(0, 35)}…
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => confirmIncident(cl)}
                    disabled={confirming === cl}
                    className="btn-primary btn-sm flex-shrink-0"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    {confirming === cl ? 'Creating…' : 'Confirm Incident'}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-5 gap-6">
        {/* Incident List */}
        <div className="col-span-2 card overflow-hidden">
          <div className="card-header">
            <span className="card-title">All Incidents ({incidents.length})</span>
          </div>
          <div className="divide-y divide-line/60 max-h-[600px] overflow-y-auto">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="p-4 space-y-2">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                </div>
              ))
            ) : incidents.length === 0 ? (
              <div className="empty-state"><Zap className="empty-icon" /><div className="empty-title">No incidents</div></div>
            ) : incidents.map(inc => (
              <button key={inc.id} onClick={() => loadDetail(inc.id)}
                className={`w-full text-left p-4 hover:bg-surface-raised transition-colors ${selected === inc.id ? 'bg-primary-50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${SEV_DOT[inc.severity] ?? 'bg-ink-muted'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono text-ink-muted">{inc.incident_number}</span>
                      <span className={`badge text-[10px] ${SEV[inc.severity] ?? ''}`}>{inc.severity}</span>
                    </div>
                    <div className="text-sm font-medium text-ink leading-snug mb-1 truncate">{inc.title}</div>
                    <div className="text-xs text-ink-muted">{inc.linked_ticket_count} tickets · {timeAgo(inc.detected_at)}</div>
                  </div>
                  {selected === inc.id && <ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-1" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="col-span-3">
          {selected && detail ? (
            <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="card overflow-hidden">
              <div className="card-header">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-ink-muted">{detail.incident_number}</span>
                    <span className={`badge ${SEV[detail.severity] ?? ''}`}>{detail.severity}</span>
                    <span className="text-xs text-ink-muted">{detail.status}</span>
                  </div>
                  <h3 className="text-base font-semibold text-ink">{detail.title}</h3>
                </div>
                <button onClick={() => setSelected(null)} className="btn-icon"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-5 space-y-5">
                {detail.description && (
                  <div>
                    <div className="label">Description</div>
                    <p className="text-sm text-ink-secondary bg-page rounded-lg p-3 border border-line leading-relaxed">{detail.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div><div className="label">Detected</div><div className="font-medium text-ink">{timeAgo(detail.detected_at)}</div></div>
                  <div><div className="label">Linked Tickets</div><div className="font-medium text-ink">{detail.linked_ticket_count}</div></div>
                  <div><div className="label">Status</div><div className="font-medium text-ink">{detail.status}</div></div>
                </div>

                {(detail.affected_departments ?? []).length > 0 && (
                  <div>
                    <div className="label">Affected Departments</div>
                    <div className="flex flex-wrap gap-2">
                      {detail.affected_departments.map((d: string) => (
                        <span key={d} className="text-xs px-2.5 py-1 bg-danger-light text-danger-dark rounded-lg font-medium">{d}</span>
                      ))}
                    </div>
                  </div>
                )}

                {detail.root_cause && (
                  <div>
                    <div className="label">Root Cause</div>
                    <p className="text-sm text-ink-secondary">{detail.root_cause}</p>
                  </div>
                )}

                {(detail.action_checklist ?? []).length > 0 && (
                  <div>
                    <div className="label">Action Checklist</div>
                    <div className="space-y-2">
                      {detail.action_checklist.map((item: any, i: number) => (
                        <div key={i} className={`flex items-center gap-2.5 text-sm ${item.done ? 'text-ink-muted' : 'text-ink'}`}>
                          <CheckCircle className={`w-4 h-4 flex-shrink-0 ${item.done ? 'text-success' : 'text-line-strong'}`} />
                          <span className={item.done ? 'line-through' : ''}>{item.task}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(detail.timeline ?? []).length > 0 && (
                  <div>
                    <div className="label">Timeline</div>
                    <div className="space-y-2">
                      {detail.timeline.map((ev: any, i: number) => (
                        <div key={i} className="flex gap-3 text-xs">
                          <div className="flex flex-col items-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                            {i < detail.timeline.length - 1 && <div className="w-px flex-1 bg-line mt-1" />}
                          </div>
                          <div className="pb-3">
                            <div className="text-ink-muted mb-0.5">{formatDate(ev.time)}</div>
                            <div className="text-ink-secondary">{ev.event}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(detail.linked_tickets ?? []).length > 0 && (
                  <div>
                    <div className="label">Linked Tickets</div>
                    <div className="space-y-1">
                      {detail.linked_tickets.map((t: any) => (
                        <div key={t.id} className="flex items-center gap-2 text-xs py-1">
                          <span className="font-mono text-primary font-medium">{t.ticket_number}</span>
                          <span className="text-ink-secondary truncate flex-1">{t.title}</span>
                          <span className="text-ink-muted">{t.department}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status actions */}
                <div className="pt-3 border-t border-line flex flex-wrap gap-2">
                  {['INVESTIGATING','MITIGATING','RESOLVED'].map(s => (
                    <button key={s} onClick={async () => { await api.updateIncident(detail.id, { status: s }); await loadDetail(detail.id) }}
                      className={`btn-sm ${detail.status === s ? 'btn-primary' : 'btn-outline'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="card empty-state h-64">
              <Zap className="empty-icon" />
              <div className="empty-title">Select an incident</div>
              <div className="empty-desc">Click any incident from the list to view full details, timeline and linked tickets</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
