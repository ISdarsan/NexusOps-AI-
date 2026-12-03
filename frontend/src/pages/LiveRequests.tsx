import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, X, Bot, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { api } from '@/lib/api'
import { priorityBadge, statusPill, slaChipClass, timeAgo } from '@/lib/utils'
import TicketDetail from '@/components/modules/TicketDetail'
import CreateTicketModal from '@/components/modules/CreateTicketModal'

const STATUSES   = ['NEW','TRIAGED','ASSIGNED','IN_PROGRESS','WAITING','RESOLVED','CLOSED']
const PRIORITIES = ['CRITICAL','HIGH','MEDIUM','LOW']

function TableSkeleton() {
  return (
    <>
      {[...Array(6)].map((_, i) => (
        <tr key={i}>
          {[...Array(8)].map((_, j) => (
            <td key={j} className="px-4 py-3 border-b border-line/60">
              <div className="skeleton h-4 rounded" style={{ width: `${60 + j * 8}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export default function LiveRequests() {
  const [tickets, setTickets] = useState<any[]>([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('')
  const [priority,setPriority]= useState('')
  const [selected,setSelected]= useState<string | null>(null)
  const [creating,setCreating]= useState(false)
  const [orchId,  setOrchId]  = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const params: Record<string,string> = {}
      if (search)   params.search   = search
      if (status)   params.status   = status
      if (priority) params.priority = priority
      const res = await api.tickets(params)
      setTickets(res.tickets ?? [])
      setTotal(res.total ?? 0)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search, status, priority])

  const handleOrchestrate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setOrchId(id)
    try { await api.orchestrateTicket(id); await load() }
    catch (err) { console.error(err) }
    finally { setOrchId(null) }
  }

  return (
    <div className="page-root">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Live Requests</h2>
          <p className="page-desc">{total} tickets total</p>
        </div>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      {/* Filters Bar */}
      <div className="card p-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="flex items-center gap-2 bg-page border border-line rounded-lg px-3 py-2 flex-1 min-w-48 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-all">
            <Search className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" />
            <input
              className="bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none flex-1"
              placeholder="Search by title, ticket number, requester…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-ink-muted hover:text-ink">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              className="select text-sm w-36 pr-8"
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="">All Status</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 w-3.5 h-3.5 text-ink-muted" />
          </div>

          {/* Priority filter */}
          <div className="relative">
            <select
              className="select text-sm w-32 pr-8"
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option value="">All Priority</option>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 w-3.5 h-3.5 text-ink-muted" />
          </div>

          {(status || priority) && (
            <button onClick={() => { setStatus(''); setPriority('') }} className="btn-ghost btn-sm text-ink-muted">
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto" aria-busy={loading} aria-label="Support tickets">
          <table className="data-table w-full" role="grid">
            <thead>
              <tr>
                {['Ticket #','Title','Department','Status','Priority','SLA','Assignee','Created',''].map(h => (
                  <th key={h} scope="col">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton /> : tickets.map(t => (
                <motion.tr
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setSelected(t.id)}
                  className="cursor-pointer"
                >
                  <td>
                    <span className="font-mono text-xs text-primary font-medium">{t.ticket_number}</span>
                    {t.is_demo && <span className="ml-1.5 text-[10px] bg-surface-raised text-ink-muted px-1.5 py-0.5 rounded">demo</span>}
                  </td>
                  <td className="max-w-xs">
                    <div className="text-sm font-medium text-ink truncate">{t.title}</div>
                    {t.ml_category && (
                      <div className="text-[10px] text-ink-muted mt-0.5">{t.ml_category}</div>
                    )}
                  </td>
                  <td className="text-ink-secondary text-xs whitespace-nowrap">{t.department?.name ?? '—'}</td>
                  <td><span className={statusPill(t.status)}>{t.status.replace('_',' ')}</span></td>
                  <td><span className={`badge ${priorityBadge(t.priority)}`}>{t.priority}</span></td>
                  <td>
                    {t.sla_status?.status ? (
                      <span className={`text-xs font-medium ${slaChipClass(t.sla_status.status)}`}>
                        {t.sla_status.status === 'breached'
                          ? '⚠ BREACHED'
                          : `${t.sla_status.hours_remaining}h left`
                        }
                      </span>
                    ) : '—'}
                  </td>
                  <td className="text-xs text-ink-secondary">{t.assignee?.name ?? <span className="text-ink-muted">Unassigned</span>}</td>
                  <td className="text-xs text-ink-muted whitespace-nowrap">{timeAgo(t.created_at)}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <button
                      onClick={e => handleOrchestrate(t.id, e)}
                      disabled={orchId === t.id}
                      className="btn-ghost btn-xs"
                      title="Run AI Orchestration"
                    >
                      <Bot className={`w-3.5 h-3.5 ${orchId === t.id ? 'animate-spin text-primary' : ''}`} />
                      {orchId === t.id ? 'Analyzing…' : 'AI Triage'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && tickets.length === 0 && (
          <div className="empty-state">
            <Search className="empty-icon" />
            <div className="empty-title">No tickets found</div>
            <div className="empty-desc">Try adjusting your search filters or create a new request</div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <TicketDetail ticketId={selected} onClose={() => setSelected(null)} onRefresh={load} />
        )}
        {creating && (
          <CreateTicketModal onClose={() => setCreating(false)} onCreated={load} />
        )}
      </AnimatePresence>
    </div>
  )
}
