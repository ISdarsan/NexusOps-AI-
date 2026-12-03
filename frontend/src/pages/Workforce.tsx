import { useEffect, useState } from 'react'
import { Users, Briefcase, CheckCircle, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'

export default function Workforce() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.employees().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  const employees = data?.employees || []

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      <div>
        <h2 className="text-xl font-bold text-text-primary">Workforce</h2>
        <p className="text-sm text-text-muted mt-0.5">Team capacity and workload distribution</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="metric-card"><div className="text-xs text-text-muted">Total Agents</div><div className="text-2xl font-bold text-accent-cyan">{employees.length}</div></div>
        <div className="metric-card"><div className="text-xs text-text-muted">Available</div><div className="text-2xl font-bold text-status-low">{employees.filter((e: any) => e.is_available).length}</div></div>
        <div className="metric-card"><div className="text-xs text-text-muted">Active Tickets</div><div className="text-2xl font-bold text-status-high">{employees.reduce((s: number, e: any) => s + e.active_tickets, 0)}</div></div>
        <div className="metric-card"><div className="text-xs text-text-muted">Over Capacity</div><div className="text-2xl font-bold text-status-critical">{employees.filter((e: any) => e.utilization_pct > 90).length}</div></div>
      </div>

      <div className="nexus-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-border">
              {['Employee', 'Role', 'Department', 'Skills', 'Workload', 'Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left table-header">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-surface-border">
                  {[...Array(6)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-surface-overlay rounded animate-pulse" /></td>)}
                </tr>
              ))
            ) : employees.map((emp: any) => (
              <tr key={emp.id} className="table-row">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center text-xs font-bold text-white">
                      {emp.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{emp.name}</div>
                      <div className="text-xs text-text-muted">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-text-secondary">{emp.role_title}</td>
                <td className="px-4 py-3 text-sm text-text-muted">{emp.department || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {(emp.skills || []).slice(0, 3).map((s: string) => (
                      <span key={s} className="text-2xs px-1.5 py-0.5 bg-surface-overlay border border-surface-border rounded text-text-muted">{s}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-surface-base rounded h-1.5 w-24">
                      <div
                        className={`h-1.5 rounded transition-all ${emp.utilization_pct > 90 ? 'bg-status-critical' : emp.utilization_pct > 70 ? 'bg-status-high' : 'bg-status-low'}`}
                        style={{ width: `${Math.min(100, emp.utilization_pct)}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-muted">{emp.active_tickets}/{emp.max_concurrent}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {emp.is_available ? (
                    <div className="flex items-center gap-1 text-xs text-status-low">
                      <CheckCircle className="w-3.5 h-3.5" /> Available
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-text-muted">
                      <AlertTriangle className="w-3.5 h-3.5" /> Unavailable
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
