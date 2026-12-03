import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Network, AlertTriangle, CheckCircle2, Activity } from 'lucide-react'
import { api } from '@/lib/api'

const NODES = [
  { id: 'INFRA', name: 'Infrastructure', x: 300, y: 160, deps: ['FIN','HR','SALES','OPS','ENG','SEC'], critical: true },
  { id: 'FIN',   name: 'Finance',        x: 90,  y: 300, deps: [], critical: false },
  { id: 'HR',    name: 'HR',             x: 190, y: 360, deps: [], critical: false },
  { id: 'SALES', name: 'Sales',          x: 420, y: 320, deps: [], critical: false },
  { id: 'OPS',   name: 'Operations',     x: 510, y: 250, deps: [], critical: false },
  { id: 'ENG',   name: 'Engineering',    x: 350, y: 70,  deps: ['INFRA'], critical: false },
  { id: 'SEC',   name: 'IT Security',    x: 140, y: 190, deps: ['INFRA'], critical: false },
  { id: 'CS',    name: 'Cust. Success',  x: 490, y: 140, deps: ['SALES'], critical: false },
]

const NODE_MAP = Object.fromEntries(NODES.map(n => [n.id, n]))

export default function DigitalTwin() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [tickets,   setTickets]   = useState<any[]>([])
  const [hovered,   setHovered]   = useState<string | null>(null)

  useEffect(() => {
    Promise.all([api.incidents(), api.tickets({ priority: 'CRITICAL' })]).then(([inc, t]) => {
      setIncidents(inc.filter((i: any) => i.status !== 'RESOLVED'))
      setTickets(t.tickets ?? [])
    })
  }, [])

  const affectedNames = new Set<string>()
  incidents.forEach(inc => (inc.affected_departments ?? []).forEach((d: string) => affectedNames.add(d)))
  tickets.forEach((t: any) => t.department?.name && affectedNames.add(t.department.name))

  const deptCritical: Record<string, number> = {}
  tickets.forEach((t: any) => {
    if (t.department?.name) deptCritical[t.department.name] = (deptCritical[t.department.name] || 0) + 1
  })

  const isAffected = (node: typeof NODES[0]) =>
    [...affectedNames].some(a => node.name.includes(a.split(' ')[0]) || a.includes(node.name.split(' ')[0]))

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h2 className="page-title">Digital Twin</h2>
          <p className="page-desc">Enterprise operational dependency map — visual model, not live monitoring</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted border border-line rounded-lg px-3 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
          {incidents.length} active incident{incidents.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* SVG Graph */}
        <div className="col-span-2 card overflow-hidden" style={{ height: 420 }}>
          <div className="card-header">
            <span className="card-title">Service Dependency Map</span>
            <div className="flex items-center gap-4 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-danger/40 border border-danger" />Affected</span>
              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary/20 border border-primary" />Core</span>
            </div>
          </div>
          <div className="relative" style={{ height: 360 }}>
            <svg width="100%" height="100%" viewBox="0 0 620 400">
              {/* Edges */}
              {NODES.map(node => node.deps.map(depId => {
                const target = NODE_MAP[depId]
                if (!target) return null
                const affected = isAffected(node) || isAffected(target)
                return (
                  <line key={`${node.id}-${depId}`}
                    x1={node.x} y1={node.y} x2={target.x} y2={target.y}
                    stroke={affected ? '#E45B70' : '#E9EAF2'} strokeWidth={affected ? 2 : 1.5}
                    strokeDasharray={affected ? '0' : '5 4'} opacity={affected ? 0.6 : 1}
                  />
                )
              }))}

              {/* Nodes */}
              {NODES.map(node => {
                const affected  = isAffected(node)
                const critical  = node.id === 'INFRA'
                const ticketCnt = deptCritical[node.name] ?? 0
                const isHov     = hovered === node.id

                return (
                  <g key={node.id}
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {affected && (
                      <motion.circle cx={node.x} cy={node.y} r={30}
                        fill="rgba(228,91,112,0.08)" stroke="rgba(228,91,112,0.25)" strokeWidth={1}
                        animate={{ r: [28, 36, 28] }} transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                    <circle cx={node.x} cy={node.y} r={22}
                      fill={affected ? '#FDE8EC' : critical ? '#F0EEFB' : '#F7F8FC'}
                      stroke={affected ? '#E45B70' : critical ? '#6558D3' : '#E9EAF2'}
                      strokeWidth={affected ? 2 : 1.5}
                    />
                    <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle"
                      fill={affected ? '#C03050' : critical ? '#6558D3' : '#7B8197'}
                      fontSize={8} fontWeight={700} fontFamily="Plus Jakarta Sans">
                      {node.id}
                    </text>
                    {ticketCnt > 0 && (
                      <g>
                        <circle cx={node.x + 17} cy={node.y - 17} r={8} fill="#E45B70" />
                        <text x={node.x + 17} y={node.y - 17} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={7} fontWeight={700}>{ticketCnt}</text>
                      </g>
                    )}
                    <text x={node.x} y={node.y + 34} textAnchor="middle"
                      fill={isHov ? '#20243A' : '#A0A6BE'} fontSize={9} fontFamily="Plus Jakarta Sans">
                      {node.name}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* Status Panel */}
        <div className="card overflow-hidden">
          <div className="card-header"><span className="card-title">Department Health</span></div>
          <div className="divide-y divide-line/60 overflow-y-auto max-h-[360px]">
            {NODES.map(node => {
              const affected = isAffected(node)
              const cnt = deptCritical[node.name] ?? 0
              return (
                <div key={node.id} className={`px-4 py-3 ${affected ? 'bg-danger-light/30' : ''}`}>
                  <div className="flex items-center gap-2">
                    {affected
                      ? <AlertTriangle className="w-3.5 h-3.5 text-danger flex-shrink-0" />
                      : <CheckCircle2 className="w-3.5 h-3.5 text-success flex-shrink-0" />
                    }
                    <span className={`text-sm font-medium ${affected ? 'text-danger-dark' : 'text-ink'}`}>{node.name}</span>
                    {cnt > 0 && <span className="ml-auto text-xs text-danger font-medium">{cnt} critical</span>}
                  </div>
                  {affected && <div className="text-xs text-danger/70 mt-0.5 ml-5">Impact detected</div>}
                </div>
              )
            })}
          </div>

          {incidents.length > 0 && (
            <div className="p-4 border-t border-line">
              <div className="section-label">Active Incidents</div>
              <div className="space-y-2">
                {incidents.slice(0, 3).map(inc => (
                  <div key={inc.id} className="p-2.5 bg-danger-light border border-danger/20 rounded-lg">
                    <div className="text-xs font-semibold text-danger-dark truncate">{inc.title}</div>
                    <div className="text-[11px] text-danger/70 mt-0.5">{inc.incident_number}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
