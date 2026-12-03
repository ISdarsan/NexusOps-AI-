import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Ticket, Zap, Bot, Wrench, MessageSquare,
  FlaskConical, Network, Users, Siren, TestTube2, ShieldCheck,
  Settings, ChevronLeft, ChevronRight, Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app'

const NAV = [
  {
    group: 'Operations',
    items: [
      { id: 'command-center',        label: 'Command Center',        icon: LayoutDashboard },
      { id: 'live-requests',         label: 'Live Requests',         icon: Ticket },
      { id: 'incident-intelligence', label: 'Incident Intelligence', icon: Zap },
      { id: 'crisis-room',           label: 'Crisis Room',           icon: Siren },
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
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex-shrink-0 h-screen flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFF 100%)',
        borderRight: '1px solid rgba(99,88,211,0.1)',
        boxShadow: '2px 0 20px rgba(99,88,211,0.06)',
      }}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center gap-3 flex-shrink-0 py-5',
        collapsed ? 'px-3 justify-center' : 'px-5'
      )}
        style={{ borderBottom: '1px solid rgba(99,88,211,0.08)' }}
      >
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #6558D3 0%, #8B7CF6 100%)',
            boxShadow: '0 2px 10px rgba(101,88,211,0.4)',
          }}
        >
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="text-sm font-bold leading-none" style={{ color: '#20243A' }}>NexusOps</div>
              <div className="text-[10px] mt-0.5 font-semibold" style={{ color: '#6558D3', letterSpacing: '0.08em' }}>AI PLATFORM</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
        {NAV.map(({ group, items }) => (
          <div key={group}>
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
            <div className="space-y-0.5">
              {items.map(({ id, label, icon: Icon }) => {
                const active = currentPage === id
                return (
                  <button
                    key={id}
                    onClick={() => setPage(id)}
                    aria-label={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'w-full flex items-center rounded-xl transition-all duration-150 cursor-pointer active:scale-[0.97]',
                      collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                      active ? 'nav-item-active' : 'nav-item'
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
                          className="text-sm flex-1 text-left"
                        >
                          {label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {active && !collapsed && (
                      <motion.div
                        layoutId="nav-dot"
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: '#6558D3' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className={cn(
        'py-3 flex-shrink-0',
        collapsed ? 'px-2 flex justify-center flex-col items-center gap-2' : 'px-3'
      )}
        style={{ borderTop: '1px solid rgba(99,88,211,0.08)' }}
      >
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-2 py-2 mb-2 rounded-xl cursor-pointer hover:bg-purple-50 transition-colors">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6558D3, #8B7CF6)' }}>
              SM
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: '#20243A' }}>Sarah Mitchell</div>
              <div className="text-[10px]" style={{ color: '#6558D3', fontWeight: 600 }}>Support Manager</div>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex items-center justify-center rounded-xl transition-all duration-150 active:scale-95',
            collapsed ? 'w-9 h-9' : 'w-full py-1.5 gap-1.5 text-xs font-medium'
          )}
          style={{ color: '#A0A6BE' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(101,88,211,0.06)'; (e.currentTarget as HTMLElement).style.color = '#6558D3'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = '#A0A6BE'; }}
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
