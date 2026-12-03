import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Network, AlertTriangle, Zap, ArrowRight } from 'lucide-react'
import { api } from '@/lib/api'

const DEPARTMENTS = [
  { id: 'INFRA', name: 'Infrastructure', x: 300, y: 150, deps: ['FIN', 'HR', 'SALES', 'OPS', 'ENG'] },
  { id: 'FIN', name: 'Finance', x: 100, y: 300, deps: [] },
  { id: 'HR', name: 'Human Resources', x: 200, y: 350, deps: [] },
  { id: 'SALES', name: 'Sales', x: 400, y: 320, deps: [] },
  { id: 'OPS', name: 'Operations', x: 500, y: 280, deps: [] },
  { id: 'ENG', name: 'Engineering', x: 350, y: 80, deps: ['INFRA'] },
  { id: 'SEC', name: 'IT Security', x: 150, y: 180, deps: ['INFRA'] },
  { id: 'CS', name: 'Customer Success', x: 500, y: 160, deps: ['SALES'] },
]

export default function DigitalTwin() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [tickets, setTickets] = useState<any[]>([])
  const [hovered, setHovered] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([api.incidents(), api.tickets({ status: 'CRITICAL' })]).then(([inc, t]) => {
      setIncidents(inc.filter((i: any) => i.status !== 'RESOLVED'))
      setTickets(t.tickets || [])
    })
  }, [])

  const affectedDepts = new Set<string>()
  incidents.forEach(inc => (inc.affected_departments || []).forEach((d: string) => affectedDepts.add(d)))
  tickets.forEach(t => t.department?.name && affectedDepts.add(t.department.name))

  const deptTickets: Record<string, number> = {}
  tickets.forEach((t: any) => {
    if (t.department?.name) deptTickets[t.department.name] = (deptTickets[t.department.name] || 0) + 1
  })

  return (
    <div className="p-6 space-y-4 max-w-7xl">
      <div className="flex items-center gap-2 mb-4">
        <Network className="w-5 h-5 text-accent-cyan" />
        <h2 className="text-xl font-bold text-text-primary">Digital Twin</h2>
        <span className="text-xs text-text-muted ml-2">Operational dependency map — visual model, not live monitoring</span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Graph */}
        <div className="nexus-card p-4 col-span-2 h-96 relative overflow-hidden">
          <svg width="100%" height="100%" viewBox="0 0 620 420" className="absolute inset-0">
            {/* Dependency edges */}
            {DEPARTMENTS.map(dept =>
              dept.deps.map(depId => {
                const target = DEPARTMENTS.find(d => d.id === depId)
                if (!target) return null
                return (
                  <line key={`${dept.id}-${depId}`}
                    x1={dept.x} y1={dept.y} x2={target.x} y2={target.y}
                    stroke="#1E2D47" strokeWidth={1.5} strokeDasharray="4"
                  />
                )
              })
            )}
            {/* Department nodes */}
            {DEPARTMENTS.map(dept => {
              const isAffected = [...affectedDepts].some(a => dept.name.includes(a) || a.includes(dept.name))
              const ticketCount = deptTickets[dept.name] || 0
              return (
                <motion.g key={dept.id}
                  onHoverStart={() => setHovered(dept.id)}
                  onHoverEnd={() => setHovered(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {isAffected && (
                    <motion.circle cx={dept.x} cy={dept.y} r={28}
                      fill="rgba(239,68,68,0.1)" stroke="rgba(239,68,68,0.3)" strokeWidth={1}
                      animate={{ r: [28, 34, 28] }} transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  <circle cx={dept.x} cy={dept.y} r={22}
                    fill={isAffected ? '#1a0a0a' : '#0F1829'}
                    stroke={isAffected ? '#EF4444' : dept.id === 'INFRA' ? '#06B6D4' : '#1E2D47'}
                    strokeWidth={isAffected ? 2 : 1}
                  />
                  <text x={dept.x} y={dept.y + 1} textAnchor="middle" dominantBaseline="middle"
                    fill={isAffected ? '#EF4444' : '#94A3B8'} fontSize={8} fontWeight={600}
                    fontFamily="Plus Jakarta Sans"
                  >
                    {dept.id}
                  </text>
                  {ticketCount > 0 && (
                    <g>
                      <circle cx={dept.x + 16} cy={dept.y - 16} r={8} fill="#EF4444" />
                      <text x={dept.x + 16} y={dept.y - 16} textAnchor="middle" dominantBaseline="middle"
                        fill="white" fontSize={7} fontWeight={700}>
                        {ticketCount}
                      </text>
                    </g>
                  )}
                  <text x={dept.x} y={dept.y + 32} textAnchor="middle"
                    fill={hovered === dept.id ? '#F1F5F9' : '#475569'} fontSize={9}
                    fontFamily="Plus Jakarta Sans"
                  >
                    {dept.name.split(' ')[0]}
                  </text>
                </motion.g>
              )
            })}
          </svg>
        </div>

        {/* Dept Status */}
        <div className="nexus-card p-4 overflow-y-auto max-h-96">
          <div className="text-sm font-semibold text-text-primary mb-3">Department Status</div>
          <div className="space-y-2">
            {DEPARTMENTS.map(dept => {
              const isAffected = [...affectedDepts].some(a => dept.name.includes(a) || a.includes(dept.name))
              const tCount = deptTickets[dept.name] || 0
              return (
                <div key={dept.id} className={`p-2 rounded-lg border text-xs ${isAffected ? 'bg-status-critical/5 border-status-critical/20' : 'bg-surface-overlay border-surface-border'}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-medium ${isAffected ? 'text-status-critical' : 'text-text-secondary'}`}>{dept.name}</span>
                    {isAffected && <AlertTriangle className="w-3 h-3 text-status-critical" />}
                  </div>
                  {tCount > 0 && <div className="text-text-muted mt-0.5">{tCount} critical ticket{tCount > 1 ? 's' : ''}</div>}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-text-muted">
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border border-status-critical bg-status-critical/20" />Affected by incident</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border border-accent-cyan bg-accent-cyan/10" />Core infrastructure</div>
        <div className="flex items-center gap-2"><div className="w-6 border-t border-dashed border-surface-border" />Dependency</div>
      </div>
    </div>
  )
}
