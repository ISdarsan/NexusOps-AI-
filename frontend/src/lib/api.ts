const BASE = '/api/v1'

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Dashboard
  dashboard: () => req<any>('/analytics/dashboard'),
  operationsPulse: () => req<any>('/analytics/operations-pulse'),
  teamWorkload: () => req<any>('/analytics/team-workload'),

  // Tickets
  tickets: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<any>(`/tickets${qs}`)
  },
  ticket: (id: string) => req<any>(`/tickets/${id}`),
  createTicket: (data: any) => req<any>('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  updateTicket: (id: string, data: any) => req<any>(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  addComment: (id: string, data: any) => req<any>(`/tickets/${id}/comments`, { method: 'POST', body: JSON.stringify(data) }),
  assignTicket: (id: string, employeeId: string) => req<any>(`/tickets/${id}/assign?employee_id=${employeeId}`, { method: 'POST' }),
  orchestrateTicket: (id: string) => req<any>(`/tickets/${id}/orchestrate`, { method: 'POST' }),

  // Incidents
  incidents: () => req<any>('/incidents'),
  incident: (id: string) => req<any>(`/incidents/${id}`),
  createIncident: (data: any) => req<any>('/incidents', { method: 'POST', body: JSON.stringify(data) }),
  updateIncident: (id: string, data: any) => req<any>(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  detectCorrelations: (threshold?: number) => req<any>(`/incidents/detect/correlate${threshold ? `?threshold=${threshold}` : ''}`),

  // Ask Nexus
  askNexus: (question: string) => req<any>('/ask-nexus/query', { method: 'POST', body: JSON.stringify({ question }) }),

  // Workforce
  employees: () => req<any>('/workforce/employees'),
  recommendAssignment: (ticketId: string) => req<any>(`/workforce/recommend/${ticketId}`),

  // Agents
  agentExecutions: () => req<any>('/agents/executions'),
  auditDecisions: () => req<any>('/agents/audits'),
  approveDecision: (id: string, approved: boolean) => req<any>(`/agents/audits/${id}/approve?approved=${approved}`, { method: 'PATCH' }),

  // Meta
  departments: () => req<any[]>('/departments'),
  notifications: () => req<any[]>('/notifications'),
  markNotificationRead: (id: string) => req<any>(`/notifications/${id}/read`, { method: 'PATCH' }),
}
