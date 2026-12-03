import { motion } from 'framer-motion'
import {
  LayoutDashboard, Ticket, Zap, Bot, Wrench, MessageSquare,
  FlaskConical, Network, Users, Siren, TestTube2, ShieldCheck, Settings,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app'

const NAV_ITEMS = [
  { id: 'command-center', label: 'Command Center', icon: LayoutDashboard, group: 'core' },
  { id: 'live-requests', label: 'Live Requests', icon: Ticket, group: 'core' },
  { id: 'incident-intelligence', label: 'Incident Intelligence', icon: Zap, group: 'core' },
  { id: 'agent-observatory', label: 'Agent Observatory', icon: Bot, group: 'ai' },
  { id: 'resolution-center', label: 'Resolution Center', icon: Wrench, group: 'ai' },
  { id: 'ask-nexus', label: 'Ask Nexus', icon: MessageSquare, group: 'ai' },
  { id: 'simulation-lab', label: 'Simulation Lab', icon: FlaskConical, group: 'intel' },
  { id: 'digital-twin', label: 'Digital Twin', icon: Network, group: 'intel' },
  { id: 'workforce', label: 'Workforce', icon: Users, group: 'intel' },
  { id: 'crisis-room', label: 'Crisis Room', icon: Siren, group: 'intel' },
  { id: 'decision-lab', label: 'Decision Lab', icon: TestTube2, group: 'admin' },
  { id: 'audit-trust', label: 'Audit & Trust', icon: ShieldCheck, group: 'admin' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'admin' },
]

const GROUP_LABELS: Record<string, string> = {
  core: 'Operations',
  ai: 'AI Intelligence',
  intel: 'Strategic',
  admin: 'System',
}

export default function Sidebar() {
  const { currentPage, setPage } = useAppStore()

  const groups = ['core', 'ai', 'intel', 'admin']

  return (
    <aside className="w-56 flex-shrink-0 bg-surface-elevated border-r border-surface-border flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-text-primary tracking-tight">NexusOps</div>
            <div className="text-2xs text-text-muted">AI Platform</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group)
          return (
            <div key={group}>
              <div className="px-3 mb-1 text-2xs text-text-dim uppercase tracking-widest font-semibold">
                {GROUP_LABELS[group]}
              </div>
              {items.map((item) => {
                const isActive = currentPage === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setPage(item.id)}
                    className={cn(isActive ? 'nav-item-active' : 'nav-item', 'w-full text-left')}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {isActive && <ChevronRight className="w-3 h-3 text-accent-cyan" />}
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      {/* Status indicator */}
      <div className="px-4 py-3 border-t border-surface-border">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-status-low animate-pulse-slow" />
          <span className="text-text-muted">System Operational</span>
        </div>
      </div>
    </aside>
  )
}
