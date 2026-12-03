import { useState, useRef, useEffect } from 'react'
import { Bell, Search, ChevronDown, AlertCircle, Info, CheckCircle, AlertTriangle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/app'
import { api } from '@/lib/api'
import { timeAgo } from '@/lib/utils'

const PAGE_TITLES: Record<string, { title: string; breadcrumb: string[] }> = {
  'command-center':        { title: 'Command Center',        breadcrumb: ['Operations'] },
  'live-requests':         { title: 'Live Requests',         breadcrumb: ['Operations'] },
  'incident-intelligence': { title: 'Incident Intelligence', breadcrumb: ['Operations'] },
  'crisis-room':           { title: 'Crisis Room',           breadcrumb: ['Operations'] },
  'agent-observatory':     { title: 'Agent Observatory',     breadcrumb: ['AI Intelligence'] },
  'resolution-center':     { title: 'Resolution Center',     breadcrumb: ['AI Intelligence'] },
  'ask-nexus':             { title: 'Ask Nexus',             breadcrumb: ['AI Intelligence'] },
  'simulation-lab':        { title: 'Simulation Lab',        breadcrumb: ['Strategic'] },
  'digital-twin':          { title: 'Digital Twin',          breadcrumb: ['Strategic'] },
  'workforce':             { title: 'Workforce',             breadcrumb: ['Strategic'] },
  'decision-lab':          { title: 'Decision Lab',          breadcrumb: ['Strategic'] },
  'audit-trust':           { title: 'Audit & Trust',         breadcrumb: ['System'] },
  'settings':              { title: 'Settings',              breadcrumb: ['System'] },
}

const NOTIF_ICON: Record<string, any> = {
  SLA_BREACH:        AlertCircle,
  SLA_RISK:          AlertTriangle,
  INCIDENT_DETECTED: Zap,
  AGENT_COMPLETE:    CheckCircle,
}

function Zap({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

export default function TopBar() {
  const { currentPage, notifications, setNotifications, unreadCount } = useAppStore()
  const [showNotifs, setShowNotifs] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const pageInfo = PAGE_TITLES[currentPage] ?? { title: currentPage, breadcrumb: [] }

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markRead = async (id: string) => {
    await api.markNotificationRead(id).catch(() => {})
    setNotifications(notifications.map((n: any) => n.id === id ? { ...n, is_read: true } : n))
  }

  return (
    <header className="h-14 border-b border-line bg-canvas flex items-center px-6 gap-4 sticky top-0 z-30 flex-shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm flex-1 min-w-0">
        {pageInfo.breadcrumb.map((crumb, i) => (
          <span key={crumb} className="text-ink-muted flex items-center gap-2">
            {crumb}
            <span className="text-line-strong">/</span>
          </span>
        ))}
        <span className="font-semibold text-ink truncate">{pageInfo.title}</span>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-page border border-line rounded-lg px-3 py-2 w-56 hover:border-line-strong transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
        <Search className="w-3.5 h-3.5 text-ink-muted flex-shrink-0" />
        <input
          className="bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none flex-1 w-full"
          placeholder="Search tickets, agents…"
        />
        <kbd className="hidden sm:flex items-center px-1 py-0.5 rounded text-[10px] text-ink-muted border border-line bg-canvas">⌘K</kbd>
      </div>

      {/* Notifications */}
      <div ref={notifRef} className="relative">
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          aria-expanded={showNotifs}
          aria-haspopup="true"
          className="btn-icon relative"
        >
          <Bell className="w-4 h-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span
              role="status"
              aria-atomic="true"
              aria-label={`${Math.min(unreadCount, 9)} unread notifications`}
              className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none pointer-events-none"
            >
              {Math.min(unreadCount, 9)}
            </span>
          )}
        </button>

        <AnimatePresence>
          {showNotifs && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute right-0 top-10 w-80 bg-canvas border border-line rounded-xl shadow-xl z-50 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-xs text-primary font-medium">{unreadCount} unread</span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-line/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-ink-muted">All caught up!</div>
                ) : notifications.slice(0, 8).map((n: any) => {
                  const Icon = NOTIF_ICON[n.type] ?? Info
                  return (
                    <button
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-surface-raised transition-colors ${!n.is_read ? 'bg-primary-50/40' : ''}`}
                    >
                      <div className="flex gap-3">
                        <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          n.priority === 'critical' ? 'text-danger' :
                          n.priority === 'high'     ? 'text-warning' : 'text-ink-muted'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-ink">{n.title}</div>
                          <div className="text-xs text-ink-secondary mt-0.5 leading-relaxed line-clamp-2">{n.message}</div>
                          <div className="text-[10px] text-ink-muted mt-1">{timeAgo(n.created_at)}</div>
                        </div>
                        {!n.is_read && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User */}
      <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-raised transition-colors">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-white">
          SM
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-xs font-semibold text-ink leading-none">Sarah Mitchell</div>
          <div className="text-[10px] text-ink-muted mt-0.5">Support Manager</div>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
      </button>
    </header>
  )
}
