import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Siren, AlertTriangle, CheckCircle2, Users, Clock, ChevronRight } from 'lucide-react'
import { api } from '@/lib/api'
import { timeAgo, formatDate } from '@/lib/utils'

const SEV: Record<string, string> = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' }

export default function CrisisRoom() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [selected,  setSelected]  = useState<any>(null)
  const [loading,   setLoading]   = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const inc = await api.incidents()
      const active = inc.filter((i: any) => i.status !== 'RESOLVED')
      setIncidents(active)
      if (active.length > 0 && !selected) {
        const detail = await api.incident(active[0].id)
        setSelected(detail)
      }
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const selectIncident = async (id: string) => {
    const d = await api.incident(id)
    setSelected(d)
  }

  return (
    <div className="page-root">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-danger-light border border-danger/20 flex items-center justify-center">
            <Siren className="w-5 h-5 text-danger" />
          </div>
          <div>
            <h2 className="page-title">Crisis Room</h2>
            <p className="page-desc">Major incident command center — real-time response coordination</p>
          </div>
        </div>
        {incidents.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 bg-danger-light border border-danger/20 rounded-xl">
            <div className="w-2 h-2 rounded-full bg-danger animate-pulse" />
            <span className="text-sm font-semibold text-danger-dark">{incidents.length} Active Incident{incidents.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {!loading && incidents.length === 0 ? (
        <div className="card empty-state py-20">
          <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" />
          <div className="empty-title text-success-dark">All Clear</div>
          <div className="empty-desc">No active major incidents. The crisis room will activate when incidents are detected.</div>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-6">
          {/* Incident List */}
          <div className="col-span-2 card overflow-hidden">
            <div className="card-header"><span className="card-title">Active Incidents</span></div>
            <div className="divide-y divide-line/60">
              {loading ? [...Array(2)].map((_, i) => <div key={i} className="p-4"><div className="skeleton h-16 rounded" /></div>) :
              incidents.map(inc => (
                <button key={inc.id} onClick={() => selectIncident(inc.id)}
                  className={`w-full text-left p-4 hover:bg-surface-raised transition-colors ${selected?.id === inc.id ? 'bg-danger-light/30' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-danger animate-pulse mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-mono text-ink-muted">{inc.incident_number}</span>
                        <span className={`badge ${SEV[inc.severity] ?? ''}`}>{inc.severity}</span>
                      </div>
                      <div className="text-sm font-semibold text-ink leading-snug mb-1 truncate">{inc.title}</div>
                      <div className="text-xs text-ink-muted">{inc.linked_ticket_count} tickets · {timeAgo(inc.detected_at)}</div>
                    </div>
                    {selected?.id === inc.id && <ChevronRight className="w-4 h-4 text-danger flex-shrink-0 mt-1" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Command Panel */}
          {selected ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-3 space-y-5">
              {/* Header Card */}
              <div className="card border-danger/30 overflow-hidden">
                <div className="bg-danger-light px-5 py-4 border-b border-danger/20">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-danger/70">{selected.incident_number}</span>
                    <span className={`badge ${SEV[selected.severity] ?? ''}`}>{selected.severity}</span>
                    <span className="text-xs text-ink-muted">{selected.status}</span>
                  </div>
                  <h3 className="text-base font-bold text-danger-dark">{selected.title}</h3>
                </div>

                <div className="p-5 grid grid-cols-3 gap-4 text-sm">
                  <div><div className="label">Detected</div><div className="font-medium text-ink flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-ink-muted" />{timeAgo(selected.detected_at)}</div></div>
                  <div><div className="label">Linked Tickets</div><div className="font-medium text-ink">{selected.linked_ticket_count}</div></div>
                  <div><div className="label">Affected Depts</div><div className="font-medium text-ink">{(selected.affected_departments ?? []).length}</div></div>
                </div>

                {(selected.affected_departments ?? []).length > 0 && (
                  <div className="px-5 pb-4 flex flex-wrap gap-2">
                    {selected.affected_departments.map((d: string) => (
                      <span key={d} className="text-xs px-2.5 py-1 bg-danger text-white rounded-lg font-medium">{d}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Response Team */}
              {(selected.response_team ?? []).length > 0 && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-ink">Response Team</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selected.response_team.map((name: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 border border-primary-200/60 rounded-lg">
                        <div className="w-5 h-5 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                          {name.split(' ').map((n: string) => n[0]).join('').slice(0,2)}
                        </div>
                        <span className="text-xs font-medium text-primary">{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Checklist */}
              {(selected.action_checklist ?? []).length > 0 && (
                <div className="card p-5">
                  <div className="text-sm font-semibold text-ink mb-3">Action Checklist</div>
                  <div className="space-y-2.5">
                    {selected.action_checklist.map((item: any, i: number) => (
                      <div key={i} className={`flex items-center gap-3 ${item.done ? 'opacity-60' : ''}`}>
                        <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${item.done ? 'text-success' : 'text-line-strong'}`} />
                        <span className={`text-sm ${item.done ? 'line-through text-ink-muted' : 'text-ink'}`}>{item.task}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {(selected.timeline ?? []).length > 0 && (
                <div className="card p-5">
                  <div className="text-sm font-semibold text-ink mb-4">Incident Timeline</div>
                  <div className="space-y-1">
                    {selected.timeline.map((ev: any, i: number) => (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-danger mt-1.5 flex-shrink-0" />
                          {i < selected.timeline.length - 1 && <div className="w-px flex-1 bg-line mt-1" />}
                        </div>
                        <div className="pb-3 flex-1">
                          <div className="text-[11px] text-ink-muted">{formatDate(ev.time)}</div>
                          <div className="text-sm text-ink-secondary mt-0.5">{ev.event}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Controls */}
              <div className="flex gap-2">
                {['INVESTIGATING','MITIGATING','RESOLVED'].map(s => (
                  <button key={s} onClick={async () => { await api.updateIncident(selected.id, { status: s }); await load() }}
                    className={`btn-sm ${selected.status === s ? 'btn-primary' : 'btn-outline'}`}>{s}</button>
                ))}
              </div>
            </motion.div>
          ) : null}
        </div>
      )}
    </div>
  )
}
