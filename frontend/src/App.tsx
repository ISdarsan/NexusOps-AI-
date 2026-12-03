import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { useAppStore } from '@/store/app'
import { api } from '@/lib/api'

import CommandCenter       from '@/pages/CommandCenter'
import LiveRequests        from '@/pages/LiveRequests'
import IncidentIntelligence from '@/pages/IncidentIntelligence'
import AgentObservatory    from '@/pages/AgentObservatory'
import ResolutionCenter    from '@/pages/ResolutionCenter'
import AskNexus            from '@/pages/AskNexus'
import SimulationLab       from '@/pages/SimulationLab'
import DigitalTwin         from '@/pages/DigitalTwin'
import Workforce           from '@/pages/Workforce'
import CrisisRoom          from '@/pages/CrisisRoom'
import DecisionLab         from '@/pages/DecisionLab'
import AuditTrust          from '@/pages/AuditTrust'
import Settings            from '@/pages/Settings'

const PAGES: Record<string, React.ComponentType> = {
  'command-center':         CommandCenter,
  'live-requests':          LiveRequests,
  'incident-intelligence':  IncidentIntelligence,
  'agent-observatory':      AgentObservatory,
  'resolution-center':      ResolutionCenter,
  'ask-nexus':              AskNexus,
  'simulation-lab':         SimulationLab,
  'digital-twin':           DigitalTwin,
  'workforce':              Workforce,
  'crisis-room':            CrisisRoom,
  'decision-lab':           DecisionLab,
  'audit-trust':            AuditTrust,
  'settings':               Settings,
}

export default function App() {
  const { currentPage, setNotifications } = useAppStore()

  useEffect(() => {
    api.notifications().then(setNotifications).catch(() => {})
    const interval = setInterval(() => {
      api.notifications().then(setNotifications).catch(() => {})
    }, 30_000)
    return () => clearInterval(interval)
  }, [])

  const PageComponent = PAGES[currentPage] ?? CommandCenter

  return (
    <div className="flex h-screen bg-page overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-page">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
              className="min-h-full"
            >
              <PageComponent />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
