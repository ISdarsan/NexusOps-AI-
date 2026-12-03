import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, Play, RefreshCw, AlertTriangle, TrendingDown, TrendingUp, Users, Ticket, Clock, BarChart3 } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

interface ScenarioCfg {
  name: string; color: string
  daily_volume: number; agents: number; agent_capacity: number
  sla_hours: { CRITICAL: number; HIGH: number; MEDIUM: number; LOW: number }
  priority_mix: { CRITICAL: number; HIGH: number; MEDIUM: number; LOW: number }
}

interface SimResult {
  scenario: string; color: string
  queue_size: number; resolved_per_day: number; sla_breach_risk: number
  utilization: number; overflow: number; backlog_days: number
}

const DEFAULTS: ScenarioCfg[] = [
  { name: 'Current State',           color: '#6558D3', daily_volume: 25, agents: 5, agent_capacity: 5, sla_hours: { CRITICAL: 4, HIGH: 8, MEDIUM: 24, LOW: 72 }, priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 } },
  { name: '+2 Infrastructure Agents',color: '#16A37A', daily_volume: 25, agents: 7, agent_capacity: 5, sla_hours: { CRITICAL: 4, HIGH: 8, MEDIUM: 24, LOW: 72 }, priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 } },
  { name: 'Critical Priority Focus', color: '#E9A23B', daily_volume: 25, agents: 5, agent_capacity: 8, sla_hours: { CRITICAL: 2, HIGH: 6,  MEDIUM: 24, LOW: 72 }, priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 } },
]

function simulate(cfg: ScenarioCfg): SimResult {
  const { daily_volume, agents, agent_capacity, priority_mix } = cfg
  const total_cap = agents * agent_capacity
  const avg_res_h = (priority_mix.CRITICAL / 100) * 2 + (priority_mix.HIGH / 100) * 4 + (priority_mix.MEDIUM / 100) * 12 + (priority_mix.LOW / 100) * 24
  const resolved_per_day = Math.min(daily_volume, (total_cap * 24) / avg_res_h)
  const overflow = Math.max(0, daily_volume - resolved_per_day)
  const utilization = Math.min(1, (daily_volume * avg_res_h) / (total_cap * 24))
  const critical_risk = Math.max(0, Math.min(1, (daily_volume * priority_mix.CRITICAL / 100) / (agents * cfg.sla_hours.CRITICAL / 2)))
  return {
    scenario: cfg.name, color: cfg.color,
    queue_size: Math.round(daily_volume * Math.max(0, 1 - resolved_per_day / daily_volume) * 3),
    resolved_per_day: Math.round(resolved_per_day),
    sla_breach_risk: Math.round(critical_risk * 100),
    utilization: Math.round(utilization * 100),
    overflow: Math.round(overflow),
    backlog_days: overflow > 0 ? Math.ceil((daily_volume * 5) / resolved_per_day) : 0,
  }
}

const CHART_TOOLTIP = { contentStyle: { background: '#fff', border: '1px solid #E9EAF2', borderRadius: 8, fontSize: 12 } }

function Bar2({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-ink-secondary">{label}</span>
        <span className="font-semibold text-ink">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, (value / max) * 100)}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
      </div>
    </div>
  )
}

export default function SimulationLab() {
  const [scenarios, setScenarios] = useState<ScenarioCfg[]>(DEFAULTS)
  const [results,   setResults]   = useState<SimResult[] | null>(null)
  const [running,   setRunning]   = useState(false)
  const [editing,   setEditing]   = useState<number | null>(null)

  const run = async () => {
    setRunning(true)
    await new Promise(r => setTimeout(r, 1400))
    setResults(scenarios.map(simulate))
    setRunning(false)
  }

  const update = (idx: number, k: string, v: any) => {
    setScenarios(prev => prev.map((s, i) => i === idx ? { ...s, [k]: v } : s))
    setResults(null)
  }

  const radarData = results ? [
    { key: 'Resolved/Day', ...Object.fromEntries(results.map(r => [r.scenario, r.resolved_per_day])) },
    { key: 'Utilization%', ...Object.fromEntries(results.map(r => [r.scenario, r.utilization])) },
    { key: 'SLA Risk (inv)', ...Object.fromEntries(results.map(r => [r.scenario, 100 - r.sla_breach_risk])) },
    { key: 'Throughput',   ...Object.fromEntries(results.map(r => [r.scenario, Math.round(r.resolved_per_day / 25 * 100)])) },
  ] : []

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="page-title">Simulation Lab</h2>
            <span className="text-xs bg-warning-light text-warning-dark border border-warning/20 px-2 py-0.5 rounded-full font-medium">⚠ Simulated — not production data</span>
          </div>
          <p className="page-desc">Configure and compare operational scenarios before making real decisions</p>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-3 gap-5">
        {scenarios.map((s, idx) => (
          <div key={idx} className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-line flex items-center gap-2" style={{ borderTopColor: s.color, borderTopWidth: 3 }}>
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
              <span className="text-sm font-semibold text-ink flex-1">{s.name}</span>
              <button onClick={() => setEditing(editing === idx ? null : idx)} className="text-xs text-primary hover:underline">
                {editing === idx ? 'Done' : 'Edit'}
              </button>
            </div>
            <div className="p-4 space-y-3">
              {editing === idx ? (
                <div className="space-y-3">
                  {[['Daily Volume', 'daily_volume'], ['Agents', 'agents'], ['Capacity/Agent', 'agent_capacity']].map(([label, key]) => (
                    <div key={key} className="flex items-center justify-between gap-3">
                      <label className="text-xs text-ink-secondary">{label}</label>
                      <input type="number" min={1} className="input w-20 text-right text-sm py-1"
                        value={(s as any)[key]}
                        onChange={e => update(idx, key, parseInt(e.target.value) || 1)} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  {[['Daily Volume', s.daily_volume, Ticket], ['Agents', s.agents, Users], ['Capacity/Agent', s.agent_capacity, Clock]].map(([label, value, Icon]: any) => (
                    <div key={label} className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-ink-muted" />
                      <span className="text-ink-secondary flex-1">{label}</span>
                      <span className="font-semibold text-ink">{value}</span>
                    </div>
                  ))}
                </div>
              )}
              {/* Priority Mix Visual */}
              <div className="mt-3 pt-3 border-t border-line">
                <div className="text-xs text-ink-muted mb-2">Priority Mix</div>
                <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
                  {[['CRITICAL','#E45B70'], ['HIGH','#E9A23B'], ['MEDIUM','#3B82F6'], ['LOW','#16A37A']].map(([p, c]) => (
                    <div key={p} className="rounded-full" style={{ flex: (s.priority_mix as any)[p], background: c }} />
                  ))}
                </div>
                <div className="flex justify-between mt-1">
                  {[['C','#E45B70'], ['H','#E9A23B'], ['M','#3B82F6'], ['L','#16A37A']].map(([p, c]) => (
                    <span key={p} className="text-[10px] font-semibold" style={{ color: c }}>{p} {(s.priority_mix as any)[['C','H','M','L'].indexOf(p) === 0 ? 'CRITICAL' : ['C','H','M','L'].indexOf(p) === 1 ? 'HIGH' : ['C','H','M','L'].indexOf(p) === 2 ? 'MEDIUM' : 'LOW']}%</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Run */}
      <div className="flex justify-center">
        <button onClick={run} disabled={running} className="btn-primary px-10 py-3">
          {running
            ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Running {scenarios.length} simulations…</>
            : <><Play className="w-4 h-4" /> Run Comparative Simulation</>
          }
        </button>
      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="divider" />
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-ink">Simulation Results</h3>
            </div>

            {/* Result Cards */}
            <div className="grid grid-cols-3 gap-5">
              {results.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="card p-5 space-y-4" style={{ borderTopColor: r.color, borderTopWidth: 3 }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                    <span className="text-sm font-semibold text-ink">{r.scenario}</span>
                  </div>

                  <div className="space-y-3">
                    <Bar2 label="Agent Utilization" value={r.utilization} max={100} color={r.utilization > 90 ? '#E45B70' : r.utilization > 70 ? '#E9A23B' : '#16A37A'} />
                    <Bar2 label="SLA Breach Risk"   value={r.sla_breach_risk} max={100} color={r.sla_breach_risk > 50 ? '#E45B70' : r.sla_breach_risk > 25 ? '#E9A23B' : '#16A37A'} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-line">
                    <div><div className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">Resolved/Day</div><div className="text-lg font-bold text-ink">{r.resolved_per_day}</div></div>
                    <div><div className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">Overflow/Day</div><div className={`text-lg font-bold ${r.overflow > 0 ? 'text-danger' : 'text-success-dark'}`}>{r.overflow}</div></div>
                  </div>

                  {r.backlog_days > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-danger bg-danger-light border border-danger/20 rounded-lg px-2.5 py-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Backlog grows — {r.backlog_days}d to clear
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Comparison chart */}
            <div className="card">
              <div className="card-header"><span className="card-title">Scenario Comparison — Key Metrics</span></div>
              <div className="p-5">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { name: 'Resolved/Day', ...Object.fromEntries(results.map(r => [r.scenario, r.resolved_per_day])) },
                    { name: 'Utilization%', ...Object.fromEntries(results.map(r => [r.scenario, r.utilization])) },
                    { name: 'SLA Risk%',    ...Object.fromEntries(results.map(r => [r.scenario, r.sla_breach_risk])) },
                  ]} margin={{ left: -10, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EAF2" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#7B8197', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#A0A6BE', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip {...CHART_TOOLTIP} />
                    {results.map(r => <Bar key={r.scenario} dataKey={r.scenario} fill={r.color} radius={[4, 4, 0, 0]} maxBarSize={36} />)}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recommendation */}
            <div className="card border-primary/20 bg-primary-50/40">
              <div className="card-header bg-transparent border-primary/10">
                <div className="flex items-center gap-2"><FlaskConical className="w-4 h-4 text-primary" /><span className="card-title text-primary">Simulation Report</span></div>
              </div>
              <div className="p-5 text-sm text-ink-secondary leading-relaxed space-y-2">
                {(() => {
                  const best = results.reduce((a, b) => a.sla_breach_risk < b.sla_breach_risk ? a : b)
                  const worst = results.reduce((a, b) => a.sla_breach_risk > b.sla_breach_risk ? a : b)
                  return <>
                    <p>Comparative simulation across <strong className="text-ink">{results.length} scenarios</strong> completed.</p>
                    <p><strong className="text-success-dark">Best SLA performance:</strong> <strong className="text-ink">{best.scenario}</strong> with {best.sla_breach_risk}% breach risk and {best.resolved_per_day} tickets resolved per day.</p>
                    <p><strong className="text-danger">Highest risk:</strong> <strong className="text-ink">{worst.scenario}</strong> with {worst.sla_breach_risk}% breach risk{worst.overflow > 0 ? ` and +${worst.overflow} overflow per day` : ''}.</p>
                    <p className="text-ink-muted text-xs pt-2 border-t border-primary/10">⚠ These are deterministic simulations based on input parameters — not guaranteed operational predictions.</p>
                  </>
                })()}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
