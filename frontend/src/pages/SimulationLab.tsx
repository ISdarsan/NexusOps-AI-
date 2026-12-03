import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, Play, ChevronRight, Users, Ticket, Clock, AlertTriangle, BarChart2, RefreshCw } from 'lucide-react'

interface ScenarioConfig {
  name: string
  daily_volume: number
  priority_mix: { CRITICAL: number; HIGH: number; MEDIUM: number; LOW: number }
  agents: number
  agent_capacity: number
  sla_hours: { CRITICAL: number; HIGH: number; MEDIUM: number; LOW: number }
}

interface SimResult {
  scenario: string
  queue_size: number
  resolved_per_day: number
  sla_breach_risk: number
  utilization: number
  overflow: number
  backlog_days: number
}

const DEFAULT_SCENARIOS: ScenarioConfig[] = [
  {
    name: 'Current State',
    daily_volume: 25,
    priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 },
    agents: 5,
    agent_capacity: 5,
    sla_hours: { CRITICAL: 4, HIGH: 8, MEDIUM: 24, LOW: 72 },
  },
  {
    name: '+2 Infrastructure Agents',
    daily_volume: 25,
    priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 },
    agents: 7,
    agent_capacity: 5,
    sla_hours: { CRITICAL: 4, HIGH: 8, MEDIUM: 24, LOW: 72 },
  },
  {
    name: 'Critical-Priority Focus',
    daily_volume: 25,
    priority_mix: { CRITICAL: 10, HIGH: 20, MEDIUM: 50, LOW: 20 },
    agents: 5,
    agent_capacity: 8,
    sla_hours: { CRITICAL: 2, HIGH: 6, MEDIUM: 24, LOW: 72 },
  },
]

function runSimulation(config: ScenarioConfig): SimResult {
  const { daily_volume, agents, agent_capacity, priority_mix, sla_hours } = config
  const total_capacity = agents * agent_capacity
  const avg_resolution_hours = (
    (priority_mix.CRITICAL / 100) * 2 +
    (priority_mix.HIGH / 100) * 4 +
    (priority_mix.MEDIUM / 100) * 12 +
    (priority_mix.LOW / 100) * 24
  )
  const resolved_per_day = Math.min(daily_volume, (total_capacity * 24) / avg_resolution_hours)
  const overflow = Math.max(0, daily_volume - resolved_per_day)
  const utilization = Math.min(1, (daily_volume * avg_resolution_hours) / (total_capacity * 24))

  const critical_sla_capacity = sla_hours.CRITICAL * agents
  const critical_volume = daily_volume * (priority_mix.CRITICAL / 100)
  const sla_breach_risk = Math.max(0, Math.min(1, critical_volume / (critical_sla_capacity / 2)))

  const backlog_days = overflow > 0 ? Math.ceil((daily_volume * 5) / resolved_per_day) : 0

  return {
    scenario: config.name,
    queue_size: Math.round(daily_volume * Math.max(0, 1 - resolved_per_day / daily_volume) * 3),
    resolved_per_day: Math.round(resolved_per_day),
    sla_breach_risk: Math.round(sla_breach_risk * 100),
    utilization: Math.round(utilization * 100),
    overflow: Math.round(overflow),
    backlog_days,
  }
}

export default function SimulationLab() {
  const [scenarios, setScenarios] = useState<ScenarioConfig[]>(DEFAULT_SCENARIOS)
  const [results, setResults] = useState<SimResult[] | null>(null)
  const [running, setRunning] = useState(false)
  const [report, setReport] = useState<string | null>(null)
  const [editing, setEditing] = useState<number | null>(null)

  const run = async () => {
    setRunning(true)
    await new Promise(r => setTimeout(r, 1200))
    const res = scenarios.map(runSimulation)
    setResults(res)

    // Generate report summary
    const best = res.reduce((a, b) => a.sla_breach_risk < b.sla_breach_risk ? a : b)
    setReport(
      `Simulation complete across ${scenarios.length} scenarios.\n\n` +
      `**Best SLA performance:** ${best.scenario} (${best.sla_breach_risk}% breach risk).\n\n` +
      res.map(r => `**${r.scenario}:** ${r.resolved_per_day} tickets/day resolved, ${r.utilization}% agent utilization, ${r.sla_breach_risk}% SLA breach risk${r.overflow > 0 ? `, +${r.overflow} ticket overflow/day` : ''}.`).join('\n\n') +
      `\n\n⚠ These are deterministic simulations based on input parameters, not guaranteed operational predictions.`
    )
    setRunning(false)
  }

  const updateScenario = (idx: number, field: string, value: any) => {
    setScenarios(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s))
    setResults(null)
    setReport(null)
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FlaskConical className="w-5 h-5 text-accent-violet" />
            <h2 className="text-xl font-bold text-text-primary">Simulation Lab</h2>
            <span className="text-xs bg-accent-violet/10 text-accent-violet px-2 py-0.5 rounded-full border border-accent-violet/20">NexusOps Engine</span>
          </div>
          <p className="text-sm text-text-muted">Multi-scenario operational simulation — compare strategies before committing</p>
        </div>
        <div className="text-xs text-text-dim bg-status-medium/10 text-status-medium px-2 py-1 rounded border border-status-medium/20">
          ⚠ Simulated — not production data
        </div>
      </div>

      {/* Scenario Configs */}
      <div className="grid grid-cols-3 gap-4">
        {scenarios.map((s, idx) => (
          <motion.div key={idx} className="nexus-card p-4" whileHover={{ scale: 1.01 }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-text-primary">{s.name}</div>
              <button onClick={() => setEditing(editing === idx ? null : idx)} className="text-xs text-text-muted hover:text-text-secondary">
                {editing === idx ? 'Done' : 'Edit'}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-text-secondary">
                <div className="flex items-center gap-1"><Ticket className="w-3 h-3" /> Daily Volume</div>
                {editing === idx ? (
                  <input type="number" className="w-16 bg-surface-base border border-surface-border rounded px-1 text-text-primary text-right" value={s.daily_volume} onChange={e => updateScenario(idx, 'daily_volume', parseInt(e.target.value))} />
                ) : <span className="font-medium text-text-primary">{s.daily_volume}</span>}
              </div>
              <div className="flex justify-between text-text-secondary">
                <div className="flex items-center gap-1"><Users className="w-3 h-3" /> Agents</div>
                {editing === idx ? (
                  <input type="number" className="w-16 bg-surface-base border border-surface-border rounded px-1 text-text-primary text-right" value={s.agents} onChange={e => updateScenario(idx, 'agents', parseInt(e.target.value))} />
                ) : <span className="font-medium text-text-primary">{s.agents}</span>}
              </div>
              <div className="flex justify-between text-text-secondary">
                <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> Capacity/Agent</div>
                {editing === idx ? (
                  <input type="number" className="w-16 bg-surface-base border border-surface-border rounded px-1 text-text-primary text-right" value={s.agent_capacity} onChange={e => updateScenario(idx, 'agent_capacity', parseInt(e.target.value))} />
                ) : <span className="font-medium text-text-primary">{s.agent_capacity}</span>}
              </div>
            </div>

            {/* Priority Mix */}
            <div className="mt-3">
              <div className="text-xs text-text-muted mb-1">Priority Mix (%)</div>
              <div className="space-y-1">
                {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(p => {
                  const colors: Record<string, string> = { CRITICAL: 'bg-status-critical', HIGH: 'bg-status-high', MEDIUM: 'bg-status-medium', LOW: 'bg-status-low' }
                  return (
                    <div key={p} className="flex items-center gap-2 text-xs">
                      <span className="text-text-dim w-14">{p}</span>
                      <div className="flex-1 bg-surface-base rounded h-1.5">
                        <div className={`${colors[p]} h-1.5 rounded`} style={{ width: `${s.priority_mix[p]}%` }} />
                      </div>
                      <span className="text-text-muted w-6 text-right">{s.priority_mix[p]}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Run Button */}
      <div className="flex justify-center">
        <button onClick={run} disabled={running} className="btn-primary px-8 py-3 text-sm">
          {running ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Running {scenarios.length} simulations…
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Run Comparative Simulation
            </>
          )}
        </button>
      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <div className="text-sm font-semibold text-text-primary">Simulation Results</div>

            <div className="grid grid-cols-3 gap-4">
              {results.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="nexus-card p-4">
                  <div className="text-sm font-semibold text-text-primary mb-3">{r.scenario}</div>
                  <div className="space-y-3">
                    <Metric label="Tickets Resolved/Day" value={r.resolved_per_day} max={50} color="cyan" unit="" />
                    <Metric label="Agent Utilization" value={r.utilization} max={100} color={r.utilization > 90 ? 'red' : r.utilization > 70 ? 'orange' : 'green'} unit="%" />
                    <Metric label="SLA Breach Risk" value={r.sla_breach_risk} max={100} color={r.sla_breach_risk > 50 ? 'red' : r.sla_breach_risk > 25 ? 'orange' : 'green'} unit="%" />
                    <Metric label="Daily Overflow" value={r.overflow} max={25} color={r.overflow > 10 ? 'red' : r.overflow > 5 ? 'orange' : 'green'} unit=" tickets" />
                    {r.backlog_days > 0 && (
                      <div className="text-xs text-status-critical flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Backlog grows: {r.backlog_days}d to clear
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Report */}
            {report && (
              <div className="nexus-card p-4 border-accent-violet/20">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart2 className="w-4 h-4 text-accent-violet" />
                  <span className="text-sm font-semibold text-text-primary">Simulation Report</span>
                </div>
                <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">{report}</div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Metric({ label, value, max, color, unit }: { label: string; value: number; max: number; color: string; unit: string }) {
  const colorMap: Record<string, string> = {
    cyan: 'bg-accent-cyan text-accent-cyan',
    green: 'bg-status-low text-status-low',
    orange: 'bg-status-high text-status-high',
    red: 'bg-status-critical text-status-critical',
  }
  const [bg, text] = (colorMap[color] ?? 'bg-accent-cyan text-accent-cyan').split(' ')
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-text-muted">{label}</span>
        <span className={`font-medium ${text}`}>{value}{unit}</span>
      </div>
      <div className="bg-surface-base rounded h-1.5">
        <div className={`${bg} h-1.5 rounded transition-all duration-700`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </div>
    </div>
  )
}
