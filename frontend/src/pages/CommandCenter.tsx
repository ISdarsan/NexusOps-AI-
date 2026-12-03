import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Ticket, AlertCircle, Clock, Users, ShieldAlert, TrendingUp,
  CheckCircle2, RefreshCw, ArrowUpRight, ArrowDownRight, Zap, Activity
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { api } from '@/lib/api'
import { timeAgo } from '@/lib/utils'

const P_COLORS: Record<string, string> = {
  CRITICAL: '#E45B70', HIGH: '#E9A23B', MEDIUM: '#3B82F6', LOW: '#16A37A',
}

const CHART_TOOLTIP = {
  contentStyle: {
    background: '#fff', border: '1px solid #E9EAF2', borderRadius: 8,
    fontSize: 12, color: '#20243A', boxShadow: '0 4px 8px rgba(32,36,58,0.08)',
  },
  cursor: { fill: 'rgba(101,88,211,0.04)' },
}

function SkeletonCard() {
  return (
    <div className="metric-card">
      <div className="skeleton h-3 w-24 rounded mb-3" />
      <div className="skeleton h-8 w-16 rounded mb-2" />
      <div className="skeleton h-2.5 w-20 rounded" />
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, delta, deltaLabel, color, alert }: {
  icon: any; label: string; value: any; delta?: number; deltaLabel?: string; color?: string; alert?: boolean
}) {
  const c = color ?? 'text-ink'
  const isUp = delta !== undefined && delta > 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`metric-card ${alert ? 'border-danger/40 bg-danger-light/20' : ''}`}
    >
      <div className="flex items-center justify-between">
        <span className="metric-label">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${alert ? 'bg-danger-light' : 'bg-surface-raised'}`}>
          <Icon className={`w-4 h-4 ${alert ? 'text-danger' : 'text-ink-secondary'}`} />
        </div>
      </div>
      <div className={`metric-value ${c}`}>{value ?? '—'}</div>
      {delta !== undefined && (
        <div className={`metric-delta ${isUp ? 'text-danger' : 'text-success-dark'}`}>
          {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          {Math.abs(delta)}% {deltaLabel}
        </div>
      )}
    </motion.div>
  )
}

export default function CommandCenter() {
  const [data, setData]       = useState<any>(null)
  const [pulse, setPulse]     = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [pLoading, setPLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const d = await api.dashboard()
      setData(d)
    } finally { setLoading(false); setRefreshing(false) }
  }

  const loadPulse = async () => {
    setPLoading(true)
    try { setPulse(await api.operationsPulse()) } finally { setPLoading(false) }
  }

  useEffect(() => { load(); loadPulse() }, [])

  const m = data?.metrics ?? {}
  const pDist = data?.priority_distribution
    ? Object.entries(data.priority_distribution).map(([name, value]) => ({ name, value: value as number }))
    : []

  return (
    <div className="page-root">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Command Center</h2>
          <p className="page-desc">Real-time operational overview — all data live from database</p>
        </div>
        <button
          onClick={() => load(true)}
          className="btn-outline btn-sm"
          disabled={refreshing}
          aria-label="Refresh dashboard data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* Metrics Grid */}
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
        aria-busy={loading}
        aria-label="Key metrics"
      >
        {loading ? (
          [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
        ) : (<>
          <MetricCard icon={Ticket}       label="Total Tickets"    value={m.total_tickets}    color="text-ink" />
          <MetricCard icon={Activity}     label="Open Tickets"     value={m.open_tickets}     color="text-primary" />
          <MetricCard icon={AlertCircle}  label="Critical"         value={m.critical_tickets} color="text-danger"  alert={m.critical_tickets > 0} />
          <MetricCard icon={Users}        label="Unassigned"       value={m.unassigned_tickets} color="text-warning-dark" alert={m.unassigned_tickets > 3} />
          <MetricCard icon={ShieldAlert}  label="SLA Breached"     value={m.sla_breached}     color="text-danger"  alert={m.sla_breached > 0} />
          <MetricCard icon={Clock}        label="SLA At Risk"      value={m.sla_at_risk}      color="text-warning-dark" />
          <MetricCard icon={TrendingUp}   label="Avg Resolution"   value={`${m.avg_resolution_hours}h`} color="text-success-dark" />
          <MetricCard icon={CheckCircle2} label="Resolved Today"   value={m.resolved_today}   color="text-success-dark" />
        </>)}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Volume Trend */}
        <div className="card col-span-2">
          <div className="card-header">
            <span className="card-title">Request Volume — 7 Days</span>
            <span className="text-xs text-ink-muted">tickets created per day</span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data?.trend_7d ?? []} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6558D3" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6558D3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAF2" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#A0A6BE', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#A0A6BE', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...CHART_TOOLTIP} />
                <Area type="monotone" dataKey="tickets" stroke="#6558D3" fill="url(#g1)" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#6558D3' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Donut */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Priority Mix</span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={130}>
              <PieChart>
                <Pie data={pDist} cx="50%" cy="50%" innerRadius={40} outerRadius={58} paddingAngle={3} dataKey="value" startAngle={90} endAngle={-270}>
                  {pDist.map((entry, i) => (
                    <Cell key={i} fill={P_COLORS[entry.name] ?? '#E9EAF2'} stroke="none" />
                  ))}
                </Pie>
                <Tooltip {...CHART_TOOLTIP} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {pDist.map((p) => (
                <div key={p.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: P_COLORS[p.name] }} />
                  <span className="text-xs text-ink-secondary flex-1">{p.name}</span>
                  <span className="text-xs font-semibold text-ink">{p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dept Workload + Operations Pulse */}
      <div className="grid grid-cols-2 gap-6">
        {/* Department Workload */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Department Workload</span>
            <span className="text-xs text-ink-muted">open tickets by team</span>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.department_workload?.slice(0, 7) ?? []} layout="vertical" margin={{ left: 0, right: 8, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAF2" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#A0A6BE', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#7B8197', fontSize: 11 }} axisLine={false} tickLine={false} width={88} />
                <Tooltip {...CHART_TOOLTIP} />
                <Bar dataKey="open"     fill="#6558D3" radius={[0, 4, 4, 0]} maxBarSize={16} name="Open" />
                <Bar dataKey="critical" fill="#E45B70" radius={[0, 4, 4, 0]} maxBarSize={16} name="Critical" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Operations Pulse */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse-soft" />
              <span className="card-title">Operations Pulse</span>
            </div>
            <button onClick={loadPulse} className="btn-icon-sm" title="Refresh insights">
              <RefreshCw className={`w-3.5 h-3.5 ${pLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="p-5 space-y-3">
            {pLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="p-3 rounded-lg bg-surface-raised">
                  <div className="skeleton h-3 w-full rounded mb-2" />
                  <div className="skeleton h-3 w-3/4 rounded" />
                </div>
              ))
            ) : (pulse?.insights ?? []).map((ins: any, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`p-3.5 rounded-lg border text-sm leading-relaxed ${
                  ins.severity === 'critical' ? 'bg-danger-light border-danger/20 text-danger-dark' :
                  ins.severity === 'warning'  ? 'bg-warning-light border-warning/20 text-warning-dark' :
                  'bg-primary-50 border-primary-200/60 text-primary-700'
                }`}
              >
                {ins.insight}
              </motion.div>
            ))}
            {!pLoading && (pulse?.insights ?? []).length === 0 && (
              <div className="text-sm text-ink-muted text-center py-4">No active insights</div>
            )}
          </div>
        </div>
      </div>

      {/* Active Incidents */}
      {(data?.active_incidents?.length ?? 0) > 0 && (
        <div className="card border-danger/30">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-danger" />
              <span className="card-title text-danger">Active Incidents</span>
              <span className="badge badge-critical ml-1">{data.active_incidents.length}</span>
            </div>
          </div>
          <div className="divide-y divide-line/60">
            {data.active_incidents.map((inc: any) => (
              <div key={inc.id} className="px-5 py-4 flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${inc.severity === 'CRITICAL' ? 'bg-danger animate-pulse' : 'bg-warning'}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-ink truncate">{inc.title}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{inc.incident_number} · {inc.affected_departments?.join(', ')}</div>
                </div>
                <span className={`badge text-xs ${inc.severity === 'CRITICAL' ? 'badge-critical' : 'badge-high'}`}>{inc.severity}</span>
                <span className="text-xs text-ink-muted">{timeAgo(inc.detected_at)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
