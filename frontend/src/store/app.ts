import { create } from 'zustand'

interface AppState {
  currentPage: string
  setPage: (page: string) => void
  notifications: any[]
  setNotifications: (n: any[]) => void
  unreadCount: number
  setUnreadCount: (n: number) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'command-center',
  setPage: (page) => set({ currentPage: page }),
  notifications: [],
  setNotifications: (n) => set({ notifications: n, unreadCount: n.filter((x: any) => !x.is_read).length }),
  unreadCount: 0,
  setUnreadCount: (n) => set({ unreadCount: n }),
}))
