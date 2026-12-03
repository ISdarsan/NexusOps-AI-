import { Database, Bot, Shield, Bell, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react'

const SECTIONS = [
  {
    title: 'Connections',
    items: [
      { icon: Database, label: 'Database',    desc: 'PostgreSQL on Supabase',    status: 'Connected', ok: true  },
      { icon: Bot,      label: 'Claude API',  desc: 'claude-haiku-4-5',          status: 'Active',    ok: true  },
      { icon: Shield,   label: 'Security',    desc: 'API keys server-side only', status: 'Secure',    ok: true  },
      { icon: Bell,     label: 'Alerts',      desc: 'SLA alerts, incident events',status: 'Active',   ok: true  },
    ],
  },
]

export default function Settings() {
  return (
    <div className="page-root max-w-3xl">
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-desc">Platform configuration, connections and system status</p>
        </div>
      </div>

      {SECTIONS.map(section => (
        <div key={section.title}>
          <div className="section-label">{section.title}</div>
          <div className="card overflow-hidden divide-y divide-line">
            {section.items.map(item => (
              <div key={item.label} className="px-5 py-4 flex items-center gap-4 hover:bg-surface-raised transition-colors">
                <div className="w-9 h-9 rounded-xl bg-surface-raised border border-line flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-ink-secondary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-ink">{item.label}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{item.desc}</div>
                </div>
                <div className={`flex items-center gap-1.5 text-xs font-medium ${item.ok ? 'text-success-dark' : 'text-danger'}`}>
                  {item.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {item.status}
                </div>
                <ChevronRight className="w-4 h-4 text-ink-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div>
        <div className="section-label">Environment</div>
        <div className="card p-5">
          <div className="font-mono text-xs space-y-2">
            {[
              ['ANTHROPIC_API_KEY', '••••••••••••••••••', 'text-success-dark'],
              ['DATABASE_URL',      'postgresql://...supabase.com/postgres', 'text-primary'],
              ['ENVIRONMENT',       'development', 'text-warning-dark'],
            ].map(([k, v, c]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="text-ink-muted w-40 flex-shrink-0">{k}</span>
                <span className="text-ink-secondary">=</span>
                <span className={c}>{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-warning-light border border-warning/20 rounded-lg text-xs text-warning-dark">
            Credentials are stored in <strong>backend/.env</strong> and never exposed to the frontend or logs.
          </div>
        </div>
      </div>
    </div>
  )
}
