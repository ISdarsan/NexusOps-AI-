import { Settings as SettingsIcon, Database, Bot, Shield, Bell } from 'lucide-react'

export default function Settings() {
  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-text-primary">Settings</h2>
        <p className="text-sm text-text-muted mt-0.5">Platform configuration</p>
      </div>

      {[
        { icon: Database, title: 'Database', desc: 'SQLite (local fallback)', status: 'Connected', color: 'text-status-low' },
        { icon: Bot, title: 'Claude API', desc: 'claude-haiku-4-5-20251001', status: 'Configured', color: 'text-status-low' },
        { icon: Shield, title: 'Security', desc: 'API keys server-side only', status: 'Secure', color: 'text-status-low' },
        { icon: Bell, title: 'Notifications', desc: 'SLA alerts, incident detection', status: 'Active', color: 'text-status-low' },
      ].map((item) => (
        <div key={item.title} className="nexus-card p-4 flex items-center gap-4">
          <item.icon className="w-5 h-5 text-text-muted flex-shrink-0" />
          <div className="flex-1">
            <div className="text-sm font-medium text-text-primary">{item.title}</div>
            <div className="text-xs text-text-muted">{item.desc}</div>
          </div>
          <span className={`text-xs font-medium ${item.color}`}>{item.status}</span>
        </div>
      ))}

      <div className="nexus-card p-4">
        <div className="text-sm font-semibold text-text-primary mb-3">Environment Variables (.env)</div>
        <div className="space-y-2 font-mono text-xs text-text-muted">
          <div>ANTHROPIC_API_KEY=<span className="text-status-low">configured</span></div>
          <div>DATABASE_URL=<span className="text-status-low">sqlite:///./nexusops.db</span></div>
          <div>ENVIRONMENT=<span className="text-accent-cyan">development</span></div>
        </div>
        <div className="mt-3 text-xs text-text-dim">Never expose credentials in frontend code or logs.</div>
      </div>
    </div>
  )
}
