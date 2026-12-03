import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, AlertCircle } from 'lucide-react'
import { api } from '@/lib/api'

export default function CreateTicketModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [depts,      setDepts]      = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error,      setError]      = useState('')
  const [form, setForm] = useState({
    title: '', description: '', requester_name: '', requester_email: '',
    department_id: '', affected_users: 1, business_impact: 3, urgency: 3, is_security: false,
  })

  useEffect(() => { api.departments().then(setDepts).catch(() => {}) }, [])

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.title || !form.description || !form.requester_name) {
      setError('Title, description and requester name are required.'); return
    }
    setSubmitting(true); setError('')
    try { await api.createTicket(form); onCreated(); onClose() }
    catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1,    opacity: 1, y: 0 }}
        exit   ={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg bg-canvas rounded-2xl border border-line shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-line flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-ink">New Support Request</h3>
            <p className="text-xs text-ink-muted mt-0.5">AI will automatically classify and prioritize this ticket</p>
          </div>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="form-group">
            <label className="label">Title <span className="text-danger">*</span></label>
            <input className="input" placeholder="Brief, clear description of the issue" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="label">Description <span className="text-danger">*</span></label>
            <textarea className="textarea min-h-[96px]" placeholder="Detailed description — include steps to reproduce, impact, and any error messages…" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Requester Name <span className="text-danger">*</span></label>
              <input className="input" placeholder="Full name" value={form.requester_name} onChange={e => set('requester_name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" placeholder="email@company.com" value={form.requester_email} onChange={e => set('requester_email', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Department</label>
            <select className="select" value={form.department_id} onChange={e => set('department_id', e.target.value)}>
              <option value="">Select department…</option>
              {depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="form-group">
              <label className="label">Affected Users</label>
              <input type="number" min={1} className="input" value={form.affected_users} onChange={e => set('affected_users', parseInt(e.target.value) || 1)} />
            </div>
            <div className="form-group">
              <label className="label">Business Impact <span className="text-ink-muted">(1-5)</span></label>
              <input type="number" min={1} max={5} className="input" value={form.business_impact} onChange={e => set('business_impact', parseInt(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="label">Urgency <span className="text-ink-muted">(1-5)</span></label>
              <input type="number" min={1} max={5} className="input" value={form.urgency} onChange={e => set('urgency', parseInt(e.target.value))} />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-line hover:border-primary/40 cursor-pointer transition-colors">
            <input type="checkbox" className="w-4 h-4 accent-primary rounded" checked={form.is_security} onChange={e => set('is_security', e.target.checked)} />
            <div>
              <div className="text-sm font-medium text-ink">Security-related issue</div>
              <div className="text-xs text-ink-muted">Automatically raises priority score</div>
            </div>
          </label>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-danger-light border border-danger/20 rounded-lg">
              <AlertCircle className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
              <span className="text-sm text-danger-dark">{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-line flex justify-end gap-3 bg-page/50">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={submitting}>
            {submitting ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating…</>
            ) : 'Create Request'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
