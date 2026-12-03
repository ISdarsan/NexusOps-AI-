import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, TrendingUp, Clock, Users, Shield, Zap, Activity, RefreshCw } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { api } from '@/lib/api'
import { timeAgo } from '@/lib/utils'

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: '#EF4444', HIGH: '#F97316', MEDIUM: '#F59E0B', LOW: '#10B981',
}

export default function CommandCenter() {
  const [data, setData] = useState<any>(null)
  const [pulse, setPulse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [pulseLoading, setPulseLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const d = await api.dashboard()
      setData(d)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const loadPulse = async () => {
    setPulseLoading(true)
    try {
      const p = await api.operationsPulse()
      setPulse(p)
    } catch (e) { console.error(e) }
    finally { setPulseLoading(false) }
  }

  useEffect(() => { load(); loadPulse() }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-text-muted text-sm flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin" /> Loading operational data…
      </div>
    </div>
  )

  const m = data?.metrics || {}
  const priorityData = data?.priority_distribution
    ? Object.entries(data.priority_distribution).map(([k, v]) => ({ name: k, value: v as number }))
    : []

  return (
    <div className="p-6 space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Command Center</h2>
          <p className="text-sm text-text-muted mt-0.5">Real-time operational overview</p>
        </div>
        <button onClick={load} className="btn-ghost text-xs">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard icon={Activity} label="Total Tickets" value={m.total_tickets} color="cyan" />
        <MetricCard icon={Zap} label="Open Tickets" value={m.open_tickets} color="blue" />
        <MetricCard icon={AlertTriangle} label="Critical" value={m.critical_tickets} color="red" alert={m.critical_tickets > 0} />
        <MetricCard icon={Users} label="Unassigned" value={m.unassigned_tickets} color="orange" alert={m.unassigned_tickets > 3} />
        <MetricCard icon={Shield} label="SLA Breached" value={m.sla_breached} color="red" alert={m.sla_breached > 0} />
        <MetricCard icon={Clock} label="SLA At Risk" value={m.sla_at_risk} color="orange" />
        <MetricCard icon={TrendingUp} label="Avg Resolution" value={`${m.avg_resolution_hours}h`} color="green" />
        <MetricCard icon={Activity} label="Resolved Today" value={m.resolved_today} color="green" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Trend */}
        <div className="nexus-card p-4 col-span-2">
          <div className="text-sm font-semibold text-text-primary mb-4">Request Volume — 7 Days</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={data?.trend_7d || []}>
              <defs>
                <linearGradient id="cgrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F1829', border: '1px solid #1E2D47', borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="tickets" stroke="#06B6D4" fill="url(#cgrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution */}
        <div className="nexus-card p-4">
          <div className="text-sm font-semibold text-text-primary mb-4">Priority Mix</div>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={2} dataKey="value">
                {priorityData.map((entry, i) => (
                  <Cell key={i} fill={PRIORITY_COLORS[entry.name] ?? '#475569'} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#0F1829', border: '1px solid #1E2D47', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {priorityData.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: PRIORITY_COLORS[p.name] }} />
                  <span className="text-text-secondary">{p.name}</span>
                </div>
                <span className="text-text-primary font-medium">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Workload + Operations Pulse */}
      <div className="grid grid-cols-2 gap-4">
        {/* Department Workload */}
        <div className="nexus-card p-4">
          <div className="text-sm font-semibold text-text-primary mb-4">Department Workload</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data?.department_workload?.slice(0, 6) || []} layout="vertical">
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip contentStyle={{ background: '#0F1829', border: '1px solid #1E2D47', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="open" fill="#06B6D4" radius={[0, 4, 4, 0]} />
              <Bar dataKey="critical" fill="#EF4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Operations Pulse */}
        <div className="nexus-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
            <span className="text-sm font-semibold text-text-primary">Operations Pulse</span>
            <button onClick={loadPulse} className="ml-auto text-text-muted hover:text-text-secondary">
              <RefreshCw className={`w-3.5 h-3.5 ${pulseLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {pulseLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-12 bg-surface-overlay rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {(pulse?.insights || []).map((ins: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-3 rounded-lg border text-xs leading-relaxed ${
                    ins.severity === 'critical' ? 'bg-status-critical/5 border-status-critical/20 text-status-critical' :
                    ins.severity === 'warning' ? 'bg-status-high/5 border-status-high/20 text-status-high' :
                    'bg-accent-cyan/5 border-accent-cyan/20 text-text-secondary'
                  }`}
                >
                  {ins.insight}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Incidents */}
      {data?.active_incidents?.length > 0 && (
        <div className="nexus-card p-4">
          <div className="text-sm font-semibold text-text-primary mb-3">Active Incidents</div>
          <div className="space-y-2">
            {data.active_incidents.map((inc: any) => (
              <div key={inc.id} className="flex items-center gap-3 p-3 bg-surface-overlay rounded-lg border border-surface-border">
                <Zap className="w-4 h-4 text-status-critical flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary truncate">{inc.title}</div>
                  <div className="text-xs text-text-muted">{inc.number} · {inc.affected_departments?.join(', ')}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded font-medium ${inc.severity === 'CRITICAL' ? 'bg-status-critical/10 text-status-critical' : 'bg-status-high/10 text-status-high'}`}>
                  {inc.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ icon: Icon, label, value, color, alert }: {
  icon: any; label: string; value: any; color: string; alert?: boolean
}) {
  const colorMap: Record<string, string> = {
    cyan: 'text-accent-cyan', blue: 'text-accent-blue',
    red: 'text-status-critical', orange: 'text-status-high',
    green: 'text-status-low', violet: 'text-accent-violet',
  }
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className={`metric-card ${alert ? 'border-status-critical/30' : ''}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">{label}</span>
        <Icon className={`w-4 h-4 ${colorMap[color] ?? 'text-text-muted'} ${alert ? 'animate-pulse' : ''}`} />
      </div>
      <div className={`text-2xl font-bold mt-1 ${colorMap[color] ?? 'text-text-primary'}`}>
        {value ?? '—'}
      </div>
    </motion.div>
  )
}
