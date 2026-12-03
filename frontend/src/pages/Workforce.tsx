import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'

export default function Workforce() {
  const [data,    setData]    = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.employees().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  const employees = data?.employees ?? []
  const stats = {
    total:       employees.length,
    available:   employees.filter((e: any) => e.is_available).length,
    activeWork:  employees.reduce((s: number, e: any) => s + e.active_tickets, 0),
    overCapacity:employees.filter((e: any) => e.utilization_pct > 90).length,
  }

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Workforce</h2>
          <p className="page-desc">Team capacity, workload distribution and assignment management</p>
        </div>
        <button onClick={() => api.employees().then(setData)} className="btn-outline btn-sm">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Agents',   value: stats.total,        color: 'text-primary' },
          { label: 'Available',      value: stats.available,    color: 'text-success-dark' },
          { label: 'Active Tickets', value: stats.activeWork,   color: 'text-warning-dark' },
          { label: 'Over Capacity',  value: stats.overCapacity, color: 'text-danger', alert: stats.overCapacity > 0 },
        ].map(s => (
          <div key={s.label} className={`metric-card ${(s as any).alert ? 'border-danger/30' : ''}`}>
            <div className="metric-label">{s.label}</div>
            <div className={`metric-value ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Employee Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto" aria-busy={loading} aria-label="Employee roster">
          <table className="data-table" role="grid">
            <thead>
              <tr>
                {['Employee','Role','Department','Skills','Workload','Utilization','Status'].map(h => <th key={h} scope="col">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(6)].map((_, i) => (
                <tr key={i}>
                  {[...Array(7)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}
                </tr>
              )) : employees.map((emp: any, i: number) => (
                <motion.tr key={emp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {emp.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-ink">{emp.name}</div>
                        <div className="text-xs text-ink-muted">{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm text-ink-secondary">{emp.role_title}</td>
                  <td className="text-sm text-ink-secondary">{emp.department ?? '—'}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {(emp.skills ?? []).slice(0, 3).map((s: string) => (
                        <span key={s} className="text-[11px] px-1.5 py-0.5 bg-surface-raised border border-line rounded text-ink-muted">{s}</span>
                      ))}
                      {(emp.skills ?? []).length > 3 && (
                        <span className="text-[11px] text-ink-muted">+{emp.skills.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{emp.active_tickets}</span>
                      <span className="text-xs text-ink-muted">/ {emp.max_concurrent}</span>
                    </div>
                  </td>
                  <td className="min-w-[120px]">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-surface-sunken overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${emp.utilization_pct > 90 ? 'bg-danger' : emp.utilization_pct > 70 ? 'bg-warning' : 'bg-success'}`}
                          style={{ width: `${Math.min(100, emp.utilization_pct)}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium w-9 text-right ${emp.utilization_pct > 90 ? 'text-danger' : emp.utilization_pct > 70 ? 'text-warning-dark' : 'text-success-dark'}`}>
                        {emp.utilization_pct}%
                      </span>
                    </div>
                  </td>
                  <td>
                    {emp.is_available ? (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-success-dark">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Available
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                        <AlertTriangle className="w-3.5 h-3.5" /> Unavailable
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && employees.length === 0 && (
          <div className="empty-state">
            <Users className="empty-icon" />
            <div className="empty-title">No employees found</div>
          </div>
        )}
      </div>
    </div>
  )
}
