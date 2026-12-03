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

function ZapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

const NOTIF_ICON: Record<string, any> = {
  SLA_BREACH: AlertCircle, SLA_RISK: AlertTriangle,
  INCIDENT_DETECTED: ZapIcon, AGENT_COMPLETE: CheckCircle,
}

export default function TopBar() {
  const { currentPage, notifications, setNotifications, unreadCount } = useAppStore()
  const [showNotifs, setShowNotifs] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const pageInfo = PAGE_TITLES[currentPage] ?? { title: currentPage, breadcrumb: [] }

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
    <header
      className="h-14 flex items-center px-6 gap-4 sticky top-0 z-30 flex-shrink-0"
      style={{
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(99,88,211,0.08)',
        boxShadow: '0 1px 20px rgba(99,88,211,0.06)',
      }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm flex-1 min-w-0">
        {pageInfo.breadcrumb.map((crumb) => (
          <span key={crumb} className="flex items-center gap-2">
            <span style={{ color: '#A0A6BE', fontSize: 13 }}>{crumb}</span>
            <span style={{ color: '#D1D5DB' }}>/</span>
          </span>
        ))}
        <span className="font-bold truncate" style={{ color: '#20243A', fontSize: 14 }}>{pageInfo.title}</span>
      </div>

      {/* Search */}
      <div
        className="flex items-center gap-2 px-3 py-2 w-56 transition-all duration-200 focus-within:w-72"
        style={{
          background: 'rgba(240,242,250,0.8)',
          border: '1px solid rgba(99,88,211,0.1)',
          borderRadius: 12,
        }}
      >
        <Search className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#A0A6BE' }} />
        <input
          className="bg-transparent text-sm focus:outline-none flex-1 w-full"
          style={{ color: '#20243A' }}
          placeholder="Search…"
        />
        <kbd
          className="hidden sm:flex items-center px-1.5 py-0.5 rounded-lg text-[10px] font-medium"
          style={{ background: '#fff', border: '1px solid rgba(99,88,211,0.12)', color: '#A0A6BE' }}
        >⌘K</kbd>
      </div>

      {/* Notifications */}
      <div ref={notifRef} className="relative">
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
          aria-expanded={showNotifs}
          className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150 active:scale-95"
          style={{ color: '#7B8197' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(101,88,211,0.08)'; (e.currentTarget as HTMLElement).style.color = '#6558D3'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = '#7B8197'; }}
        >
          <Bell className="w-4 h-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span
              role="status"
              aria-label={`${unreadCount} unread`}
              className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-[9px] font-bold rounded-full flex items-center justify-center pointer-events-none"
              style={{ background: 'linear-gradient(135deg, #E45B70, #F07080)', boxShadow: '0 2px 6px rgba(228,91,112,0.4)' }}
            >
              {Math.min(unreadCount, 9)}
            </span>
          )}
        </button>

        <AnimatePresence>
          {showNotifs && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.14 }}
              className="absolute right-0 top-11 w-80 overflow-hidden"
              style={{
                background: '#fff',
                border: '1px solid rgba(99,88,211,0.1)',
                borderRadius: 16,
                boxShadow: '0 8px 32px rgba(99,88,211,0.15), 0 2px 8px rgba(32,36,58,0.08)',
              }}
            >
              <div className="px-4 py-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(99,88,211,0.07)' }}>
                <span className="text-sm font-bold" style={{ color: '#20243A' }}>Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(101,88,211,0.1)', color: '#6558D3' }}>
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y" style={{ '--tw-divide-opacity': 1 } as any}>
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm" style={{ color: '#A0A6BE' }}>All caught up! ✓</div>
                ) : notifications.slice(0, 8).map((n: any) => {
                  const Icon = NOTIF_ICON[n.type] ?? Info
                  return (
                    <button key={n.id} onClick={() => markRead(n.id)}
                      className="w-full text-left px-4 py-3 transition-colors"
                      style={{ background: !n.is_read ? 'rgba(101,88,211,0.03)' : '' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(101,88,211,0.05)')}
                      onMouseLeave={e => (e.currentTarget.style.background = !n.is_read ? 'rgba(101,88,211,0.03)' : '')}
                    >
                      <div className="flex gap-3">
                        <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          n.priority === 'critical' ? 'text-red-500' :
                          n.priority === 'high' ? 'text-amber-500' : 'text-slate-400'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold" style={{ color: '#20243A' }}>{n.title}</div>
                          <div className="text-xs mt-0.5 leading-relaxed line-clamp-2" style={{ color: '#7B8197' }}>{n.message}</div>
                          <div className="text-[10px] mt-1" style={{ color: '#A0A6BE' }}>{timeAgo(n.created_at)}</div>
                        </div>
                        {!n.is_read && (
                          <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                            style={{ background: '#6558D3', boxShadow: '0 0 6px rgba(101,88,211,0.5)' }} />
                        )}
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
      <button
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all duration-150"
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(101,88,211,0.06)')}
        onMouseLeave={e => (e.currentTarget.style.background = '')}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #6558D3, #8B7CF6)', boxShadow: '0 2px 6px rgba(101,88,211,0.35)' }}>
          SM
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-xs font-bold leading-none" style={{ color: '#20243A' }}>Sarah Mitchell</div>
          <div className="text-[10px] mt-0.5 font-semibold" style={{ color: '#6558D3' }}>Manager</div>
        </div>
        <ChevronDown className="w-3.5 h-3.5" style={{ color: '#A0A6BE' }} />
      </button>
    </header>
  )
}
