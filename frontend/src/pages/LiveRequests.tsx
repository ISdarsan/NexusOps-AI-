import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Filter, ChevronDown, X, Bot, Clock, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'
import { priorityColor, statusColor, timeAgo, formatDate } from '@/lib/utils'
import TicketDetail from '@/components/modules/TicketDetail'
import CreateTicketModal from '@/components/modules/CreateTicketModal'

const STATUSES = ['', 'NEW', 'TRIAGED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED']
const PRIORITIES = ['', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export default function LiveRequests() {
  const [tickets, setTickets] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [orchestrating, setOrchestrating] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (search) params.search = search
      if (status) params.status = status
      if (priority) params.priority = priority
      const res = await api.tickets(params)
      setTickets(res.tickets)
      setTotal(res.total)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search, status, priority])

  const handleOrchestrate = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setOrchestrating(ticketId)
    try {
      await api.orchestrateTicket(ticketId)
      await load()
    } catch (err) { console.error(err) }
    finally { setOrchestrating(null) }
  }

  return (
    <div className="p-6 space-y-4 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-text-primary">Live Requests</h2>
          <p className="text-sm text-text-muted mt-0.5">{total} tickets total</p>
        </div>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-surface-elevated border border-surface-border rounded-lg px-3 py-2 flex-1 min-w-48">
          <Search className="w-3.5 h-3.5 text-text-muted" />
          <input
            className="bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none flex-1"
            placeholder="Search tickets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch('')}><X className="w-3.5 h-3.5 text-text-muted" /></button>}
        </div>

        <select className="select-field w-36 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>

        <select className="select-field w-36 text-sm" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All Priority</option>
          {PRIORITIES.filter(Boolean).map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Tickets Table */}
      <div className="nexus-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-border">
              {['Ticket', 'Title', 'Department', 'Status', 'Priority', 'SLA', 'Created', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left table-header">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-surface-border">
                  {[...Array(8)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-surface-overlay rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : tickets.map((t) => (
              <motion.tr
                key={t.id}
                className="table-row cursor-pointer"
                onClick={() => setSelected(t.id)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-accent-cyan">{t.ticket_number}</span>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <div className="text-sm font-medium text-text-primary truncate">{t.title}</div>
                  {t.is_demo && <span className="text-2xs text-text-dim bg-surface-overlay px-1.5 py-0.5 rounded">DEMO</span>}
                </td>
                <td className="px-4 py-3 text-xs text-text-secondary">{t.department?.name || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`status-badge text-xs ${statusColor(t.status)}`}>{t.status.replace('_', ' ')}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`priority-badge ${priorityColor(t.priority)}`}>{t.priority}</span>
                </td>
                <td className="px-4 py-3">
                  {t.sla_status?.status ? (
                    <div className="text-xs">
                      <span className={
                        t.sla_status.status === 'breached' || t.sla_status.status === 'critical'
                          ? 'text-status-critical font-medium'
                          : t.sla_status.status === 'at_risk'
                          ? 'text-status-high font-medium'
                          : 'text-text-muted'
                      }>
                        {t.sla_status.status === 'breached' ? '⚠ BREACHED' : `${t.sla_status.hours_remaining}h`}
                      </span>
                    </div>
                  ) : '—'}
                </td>
                <td className="px-4 py-3 text-xs text-text-muted">{timeAgo(t.created_at)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={(e) => handleOrchestrate(t.id, e)}
                    disabled={orchestrating === t.id}
                    className="btn-ghost text-xs py-1 px-2"
                    title="Run AI Orchestration"
                  >
                    <Bot className={`w-3.5 h-3.5 ${orchestrating === t.id ? 'animate-spin text-accent-cyan' : ''}`} />
                    {orchestrating === t.id ? '' : 'Triage'}
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {!loading && tickets.length === 0 && (
          <div className="p-12 text-center text-text-muted text-sm">No tickets found</div>
        )}
      </div>

      {/* Ticket Detail Panel */}
      <AnimatePresence>
        {selected && (
          <TicketDetail ticketId={selected} onClose={() => setSelected(null)} onRefresh={load} />
        )}
      </AnimatePresence>

      {/* Create Ticket Modal */}
      <AnimatePresence>
        {creating && (
          <CreateTicketModal onClose={() => setCreating(false)} onCreated={load} />
        )}
      </AnimatePresence>
    </div>
  )
}
