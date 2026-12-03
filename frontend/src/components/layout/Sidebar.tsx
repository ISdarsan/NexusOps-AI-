import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Ticket, Zap, Bot, Wrench, MessageSquare,
  FlaskConical, Network, Users, Siren, TestTube2, ShieldCheck,
  Settings, ChevronLeft, ChevronRight, TrendingUp, Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app'

const NAV = [
  {
    group: 'Operations',
    items: [
      { id: 'command-center',       label: 'Command Center',       icon: LayoutDashboard },
      { id: 'live-requests',        label: 'Live Requests',        icon: Ticket },
      { id: 'incident-intelligence',label: 'Incident Intelligence',icon: Zap },
      { id: 'crisis-room',          label: 'Crisis Room',          icon: Siren },
    ],
  },
  {
    group: 'AI Intelligence',
    items: [
      { id: 'agent-observatory', label: 'Agent Observatory', icon: Bot },
      { id: 'resolution-center', label: 'Resolution Center', icon: Wrench },
      { id: 'ask-nexus',         label: 'Ask Nexus',         icon: MessageSquare },
    ],
  },
  {
    group: 'Strategic',
    items: [
      { id: 'simulation-lab', label: 'Simulation Lab', icon: FlaskConical },
      { id: 'digital-twin',   label: 'Digital Twin',   icon: Network },
      { id: 'workforce',      label: 'Workforce',      icon: Users },
      { id: 'decision-lab',   label: 'Decision Lab',   icon: TestTube2 },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'audit-trust', label: 'Audit & Trust', icon: ShieldCheck },
      { id: 'settings',    label: 'Settings',      icon: Settings },
    ],
  },
]

export default function Sidebar() {
  const { currentPage, setPage } = useAppStore()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 224 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex-shrink-0 h-screen bg-canvas border-r border-line flex flex-col overflow-hidden"
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center gap-3 border-b border-line flex-shrink-0',
        collapsed ? 'px-3 py-4 justify-center' : 'px-5 py-4'
      )}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-primary-sm">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="text-sm font-bold text-ink leading-none">NexusOps</div>
              <div className="text-[10px] text-ink-muted mt-0.5 font-medium">AI Platform</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {NAV.map(({ group, items }) => (
          <div key={group} className="mb-2">
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="nav-group-label"
                >
                  {group}
                </motion.div>
              )}
            </AnimatePresence>
            {items.map(({ id, label, icon: Icon }) => {
              const active = currentPage === id
              return (
                <button
                  key={id}
                  onClick={() => setPage(id)}
                  aria-label={collapsed ? label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'w-full flex items-center rounded-lg transition-all duration-100 cursor-pointer mb-0.5 active:scale-95',
                    collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2',
                    active
                      ? 'bg-primary-50 text-primary font-semibold'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-raised'
                  )}
                >
                  <Icon className={cn('flex-shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} aria-hidden="true" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.12 }}
                        className="text-sm truncate"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {active && !collapsed && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                    />
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Status + Collapse */}
      <div className={cn(
        'border-t border-line py-3 flex-shrink-0',
        collapsed ? 'px-2 flex justify-center' : 'px-3'
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2 px-2 py-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">M</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-ink truncate">Support Manager</div>
              <div className="text-[10px] text-ink-muted">manager@nexus.corp</div>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={cn(
            'flex items-center justify-center rounded-lg transition-colors active:scale-95',
            collapsed ? 'w-full py-2 text-ink-secondary hover:bg-surface-raised' : 'w-full py-1.5 gap-2 text-xs text-ink-muted hover:text-ink hover:bg-surface-raised'
          )}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" aria-hidden="true" />
            : <><ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" /><span>Collapse</span></>
          }
        </button>
      </div>
    </motion.aside>
  )
}
