import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function priorityColor(p: string) {
  const map: Record<string, string> = {
    CRITICAL: 'priority-critical',
    HIGH: 'priority-high',
    MEDIUM: 'priority-medium',
    LOW: 'priority-low',
  }
  return map[p] ?? 'priority-low'
}

export function statusColor(s: string) {
  const map: Record<string, string> = {
    NEW: 'bg-accent-blue/10 text-accent-blue',
    TRIAGED: 'bg-accent-violet/10 text-accent-violet',
    ASSIGNED: 'bg-accent-cyan/10 text-accent-cyan',
    IN_PROGRESS: 'bg-status-high/10 text-status-high',
    WAITING: 'bg-text-muted/20 text-text-secondary',
    RESOLVED: 'bg-status-low/10 text-status-low',
    CLOSED: 'bg-surface-overlay text-text-muted',
  }
  return map[s] ?? 'bg-surface-overlay text-text-muted'
}

export function slaStatusColor(s: string) {
  const map: Record<string, string> = {
    breached: 'text-status-critical',
    critical: 'text-status-critical',
    at_risk: 'text-status-high',
    warning: 'text-status-medium',
    healthy: 'text-status-low',
    unknown: 'text-text-muted',
  }
  return map[s] ?? 'text-text-muted'
}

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
