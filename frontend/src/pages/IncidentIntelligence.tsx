import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle, Plus, RefreshCw, ChevronRight, CheckCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { timeAgo, formatDate } from '@/lib/utils'

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: 'text-status-critical', HIGH: 'text-status-high',
  MEDIUM: 'text-status-medium', LOW: 'text-status-low',
}

export default function IncidentIntelligence() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [clusters, setClusters] = useState<any[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [detail, setDetail] = useState<any>(null)
  const [detecting, setDetecting] = useState(false)
  const [creating, setCreating] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const inc = await api.incidents()
      setIncidents(inc)
    } finally { setLoading(false) }
  }

  const detect = async () => {
    setDetecting(true)
    try {
      const res = await api.detectCorrelations(0.2)
      setClusters(res.clusters || [])
    } finally { setDetecting(false) }
  }

  const loadDetail = async (id: string) => {
    const d = await api.incident(id)
    setDetail(d)
    setSelected(id)
  }

  const confirmIncident = async (cluster: any) => {
    const inc = await api.createIncident({
      title: `Correlated Incident — ${cluster.affected_departments.join(', ')}`,
      description: `Automatically detected correlation between ${cluster.ticket_count} tickets across departments: ${cluster.affected_departments.join(', ')}`,
      severity: cluster.severity_suggestion,
      ticket_ids: cluster.ticket_ids,
    })
    await load()
    setClusters(prev => prev.filter(c => c !== cluster))
  }

  useEffect(() => { load(); detect() }, [])

  return (
    <div className="p-6 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Incident Intelligence</h2>
          <p className="text-sm text-text-muted mt-0.5">Swarm detection and incident correlation</p>
        </div>
        <div className="flex gap-2">
          <button onClick={detect} disabled={detecting} className="btn-ghost text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
            {detecting ? 'Detecting…' : 'Detect Correlations'}
          </button>
        </div>
      </div>

      {/* Detected Clusters */}
      {clusters.length > 0 && (
        <div className="nexus-card p-4 border-status-high/30">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-status-high" />
            <span className="text-sm font-semibold text-status-high">
              {clusters.length} Potential Incident{clusters.length > 1 ? 's' : ''} Detected
            </span>
            <span className="text-xs text-text-muted">— NexusOps detected correlated tickets</span>
          </div>

          <div className="space-y-3">
            {clusters.map((cluster, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-status-high/5 border border-status-high/20 rounded-lg"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-text-primary mb-1">
                      {cluster.ticket_count} correlated tickets — {cluster.affected_departments.join(', ')}
                    </div>
                    <div className="text-xs text-text-muted space-y-0.5">
                      <div>Confidence: {(cluster.confidence * 100).toFixed(0)}% · Total affected users: {cluster.total_affected_users}</div>
                      <div>Suggested severity: {cluster.severity_suggestion}</div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {cluster.sample_tickets?.map((t: any) => (
                        <span key={t.id} className="text-2xs bg-surface-overlay px-1.5 py-0.5 rounded text-text-muted">
                          {t.ticket_number}: {t.title?.slice(0, 40)}…
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => confirmIncident(cluster)}
                    className="btn-primary text-xs flex-shrink-0"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Confirm Incident
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Active Incidents List */}
      <div className="nexus-card overflow-hidden">
        <div className="px-4 py-3 border-b border-surface-border">
          <span className="text-sm font-semibold text-text-primary">All Incidents ({incidents.length})</span>
        </div>
        <div className="divide-y divide-surface-border">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4 flex gap-4">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-overlay rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-surface-overlay rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))
          ) : incidents.length === 0 ? (
            <div className="p-12 text-center text-text-muted text-sm">No incidents found</div>
          ) : incidents.map((inc) => (
            <div
              key={inc.id}
              onClick={() => loadDetail(inc.id)}
              className={`p-4 hover:bg-surface-overlay cursor-pointer transition-colors ${selected === inc.id ? 'bg-surface-overlay' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-text-muted">{inc.incident_number}</span>
                    <span className={`text-xs font-semibold ${SEVERITY_COLORS[inc.severity] ?? 'text-text-muted'}`}>{inc.severity}</span>
                    <span className="text-xs text-text-muted">{inc.status}</span>
                  </div>
                  <div className="text-sm font-medium text-text-primary">{inc.title}</div>
                  <div className="text-xs text-text-muted mt-1">
                    {inc.linked_ticket_count} tickets · {inc.affected_departments?.join(', ')}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs text-text-muted">{timeAgo(inc.detected_at)}</div>
                  {inc.linked_ticket_count > 0 && (
                    <div className="text-xs text-accent-cyan mt-1">{inc.linked_ticket_count} linked</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Incident Detail Panel */}
      {selected && detail && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="nexus-card p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-text-primary">{detail.title}</h3>
            <button onClick={() => setSelected(null)} className="text-text-muted hover:text-text-secondary text-xs">Close</button>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div><div className="text-xs text-text-muted mb-0.5">Severity</div><div className={`font-medium ${SEVERITY_COLORS[detail.severity]}`}>{detail.severity}</div></div>
            <div><div className="text-xs text-text-muted mb-0.5">Status</div><div className="font-medium text-text-primary">{detail.status}</div></div>
            <div><div className="text-xs text-text-muted mb-0.5">Detected</div><div className="text-text-secondary">{timeAgo(detail.detected_at)}</div></div>
          </div>

          {detail.description && (
            <div>
              <div className="text-xs text-text-muted mb-1">Description</div>
              <p className="text-sm text-text-secondary bg-surface-overlay p-3 rounded-lg">{detail.description}</p>
            </div>
          )}

          {detail.root_cause && (
            <div>
              <div className="text-xs text-text-muted mb-1">Root Cause</div>
              <p className="text-sm text-text-secondary">{detail.root_cause}</p>
            </div>
          )}

          {detail.action_checklist?.length > 0 && (
            <div>
              <div className="text-xs text-text-muted mb-2">Action Checklist</div>
              <div className="space-y-1">
                {detail.action_checklist.map((item: any, i: number) => (
                  <div key={i} className={`flex items-center gap-2 text-sm ${item.done ? 'text-text-muted line-through' : 'text-text-secondary'}`}>
                    <CheckCircle className={`w-3.5 h-3.5 ${item.done ? 'text-status-low' : 'text-surface-border'}`} />
                    {item.task}
                  </div>
                ))}
              </div>
            </div>
          )}

          {detail.timeline?.length > 0 && (
            <div>
              <div className="text-xs text-text-muted mb-2">Timeline</div>
              <div className="space-y-2">
                {detail.timeline.map((event: any, i: number) => (
                  <div key={i} className="flex gap-3 text-xs">
                    <div className="text-text-dim w-32 flex-shrink-0">{formatDate(event.time)}</div>
                    <div className="text-text-secondary">{event.event}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Linked Tickets */}
          {detail.linked_tickets?.length > 0 && (
            <div>
              <div className="text-xs text-text-muted mb-2">Linked Tickets ({detail.linked_tickets.length})</div>
              <div className="space-y-1">
                {detail.linked_tickets.map((t: any) => (
                  <div key={t.id} className="flex items-center gap-2 text-xs text-text-secondary">
                    <span className="font-mono text-accent-cyan">{t.ticket_number}</span>
                    <span className="truncate">{t.title}</span>
                    <span className="ml-auto text-text-muted">{t.department}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Update */}
          <div className="flex gap-2 pt-2 border-t border-surface-border">
            {['INVESTIGATING', 'MITIGATING', 'RESOLVED'].map(s => (
              <button key={s} onClick={async () => { await api.updateIncident(detail.id, { status: s }); await loadDetail(detail.id) }}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  detail.status === s ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-surface-base border-surface-border text-text-muted hover:text-text-secondary'
                }`}>
                {s}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
