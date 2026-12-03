import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { api } from '@/lib/api'

export default function CreateTicketModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [departments, setDepartments] = useState<any[]>([])
  const [form, setForm] = useState({
    title: '', description: '', requester_name: '', requester_email: '',
    department_id: '', affected_users: 1, business_impact: 3, urgency: 3, is_security: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { api.departments().then(setDepartments).catch(() => {}) }, [])

  const submit = async () => {
    if (!form.title || !form.description || !form.requester_name) {
      setError('Title, description and requester name are required.'); return
    }
    setSubmitting(true); setError('')
    try {
      await api.createTicket(form)
      onCreated(); onClose()
    } catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg bg-surface-elevated border border-surface-border rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-surface-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-text-primary">New Support Request</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-text-muted" /></button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-xs text-text-muted mb-1.5 block">Title *</label>
            <input className="input-field" placeholder="Brief description of the issue" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1.5 block">Description *</label>
            <textarea className="input-field min-h-24 resize-none" placeholder="Detailed description…" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted mb-1.5 block">Requester Name *</label>
              <input className="input-field" placeholder="Your name" value={form.requester_name} onChange={(e) => set('requester_name', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1.5 block">Email</label>
              <input className="input-field" placeholder="email@company.com" value={form.requester_email} onChange={(e) => set('requester_email', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1.5 block">Department</label>
            <select className="select-field" value={form.department_id} onChange={(e) => set('department_id', e.target.value)}>
              <option value="">Select department…</option>
              {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-text-muted mb-1.5 block">Affected Users</label>
              <input type="number" min={1} className="input-field" value={form.affected_users} onChange={(e) => set('affected_users', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1.5 block">Business Impact (1-5)</label>
              <input type="number" min={1} max={5} className="input-field" value={form.business_impact} onChange={(e) => set('business_impact', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1.5 block">Urgency (1-5)</label>
              <input type="number" min={1} max={5} className="input-field" value={form.urgency} onChange={(e) => set('urgency', parseInt(e.target.value))} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="security" checked={form.is_security} onChange={(e) => set('is_security', e.target.checked)} className="accent-accent-cyan" />
            <label htmlFor="security" className="text-sm text-text-secondary">Security-related issue</label>
          </div>
          {error && <div className="p-3 bg-status-critical/10 border border-status-critical/20 rounded-lg text-sm text-status-critical">{error}</div>}
        </div>

        <div className="px-6 py-4 border-t border-surface-border flex justify-end gap-3">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={submitting}>
            {submitting ? 'Creating…' : 'Create Request'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
