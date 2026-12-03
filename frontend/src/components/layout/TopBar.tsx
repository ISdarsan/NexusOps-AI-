import { useState } from 'react'
import { Bell, Search, User, AlertTriangle } from 'lucide-react'
import { useAppStore } from '@/store/app'
import { timeAgo } from '@/lib/utils'
import { api } from '@/lib/api'

const PAGE_TITLES: Record<string, string> = {
  'command-center': 'Command Center',
  'live-requests': 'Live Requests',
  'incident-intelligence': 'Incident Intelligence',
  'agent-observatory': 'Agent Observatory',
  'resolution-center': 'Resolution Center',
  'ask-nexus': 'Ask Nexus',
  'simulation-lab': 'Simulation Lab',
  'digital-twin': 'Digital Twin',
  'workforce': 'Workforce',
  'crisis-room': 'Crisis Room',
  'decision-lab': 'Decision Lab',
  'audit-trust': 'Audit & Trust',
  'settings': 'Settings',
}

export default function TopBar() {
  const { currentPage, notifications, unreadCount, setNotifications } = useAppStore()
  const [showNotifs, setShowNotifs] = useState(false)

  const markRead = async (id: string) => {
    await api.markNotificationRead(id).catch(() => {})
    setNotifications(notifications.map((n) => n.id === id ? { ...n, is_read: true } : n))
  }

  return (
    <header className="h-12 border-b border-surface-border bg-surface-elevated flex items-center px-4 gap-4 sticky top-0 z-30">
      <h1 className="text-sm font-semibold text-text-primary flex-1">
        {PAGE_TITLES[currentPage] ?? currentPage}
      </h1>

      {/* Search */}
      <div className="flex items-center gap-2 bg-surface-base border border-surface-border rounded-lg px-3 py-1.5 w-52">
        <Search className="w-3.5 h-3.5 text-text-muted" />
        <input
          className="bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none flex-1"
          placeholder="Search tickets, agents…"
        />
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          className="relative p-1.5 text-text-secondary hover:text-text-primary rounded-lg hover:bg-surface-overlay transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-status-critical text-white text-2xs rounded-full flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {showNotifs && (
          <div className="absolute right-0 top-8 w-80 bg-surface-elevated border border-surface-border rounded-xl shadow-card z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-border flex items-center justify-between">
              <span className="text-sm font-semibold">Notifications</span>
              <span className="text-xs text-text-muted">{unreadCount} unread</span>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-text-muted text-sm">No notifications</div>
              ) : (
                notifications.slice(0, 8).map((n: any) => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`px-4 py-3 border-b border-surface-border cursor-pointer hover:bg-surface-overlay transition-colors ${!n.is_read ? 'bg-accent-cyan/5' : ''}`}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${n.priority === 'critical' ? 'text-status-critical' : n.priority === 'high' ? 'text-status-high' : 'text-text-muted'}`} />
                      <div>
                        <div className="text-xs font-medium text-text-primary">{n.title}</div>
                        <div className="text-xs text-text-muted mt-0.5 leading-relaxed">{n.message}</div>
                        <div className="text-2xs text-text-dim mt-1">{timeAgo(n.created_at)}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* User */}
      <div className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-surface-overlay cursor-pointer">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center">
          <User className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-xs font-medium text-text-secondary">Manager</span>
      </div>
    </header>
  )
}
