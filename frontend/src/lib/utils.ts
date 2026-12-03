import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function priorityBadge(p: string) {
  const map: Record<string, string> = {
    CRITICAL: 'badge-critical',
    HIGH:     'badge-high',
    MEDIUM:   'badge-medium',
    LOW:      'badge-low',
  }
  return map[p] ?? 'badge-low'
}

/** Legacy alias kept for components that still use priorityColor */
export const priorityColor = priorityBadge

export function priorityDot(p: string) {
  const map: Record<string, string> = {
    CRITICAL: 'dot-critical',
    HIGH:     'dot-high',
    MEDIUM:   'dot-medium',
    LOW:      'dot-low',
  }
  return map[p] ?? 'dot-low'
}

export function statusPill(s: string) {
  const map: Record<string, string> = {
    NEW:         'status-new',
    TRIAGED:     'status-triaged',
    ASSIGNED:    'status-assigned',
    IN_PROGRESS: 'status-in-progress',
    WAITING:     'status-waiting',
    RESOLVED:    'status-resolved',
    CLOSED:      'status-closed',
  }
  return map[s] ?? 'status-pill bg-surface-raised text-ink-secondary'
}

/** Legacy alias */
export const statusColor = statusPill

export function slaChipClass(s: string) {
  const map: Record<string, string> = {
    breached: 'text-danger font-semibold',
    critical: 'text-danger font-semibold',
    at_risk:  'text-warning-dark font-medium',
    warning:  'text-warning-dark',
    healthy:  'text-success-dark',
    unknown:  'text-ink-muted',
  }
  return map[s] ?? 'text-ink-muted'
}

/** Legacy alias */
export const slaStatusColor = slaChipClass

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function priorityTextColor(p: string): string {
  const map: Record<string, string> = {
    CRITICAL: 'text-danger',
    HIGH:     'text-warning-dark',
    MEDIUM:   'text-info',
    LOW:      'text-success-dark',
  }
  return map[p] ?? 'text-ink-secondary'
}

export function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}
