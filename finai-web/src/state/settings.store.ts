import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemePreference = 'light' | 'dark';

interface SettingsState {
  theme: ThemePreference;
  sidebarCollapsed: boolean;
  notificationsEnabled: boolean;
  fcmToken?: string;
  setTheme: (theme: ThemePreference) => void;
  toggleSidebar: () => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setFcmToken: (token?: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      notificationsEnabled: false,
      fcmToken: undefined,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () =>
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        })),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setFcmToken: (fcmToken) => set({ fcmToken }),
    }),
    {
      name: 'finai:settings',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        notificationsEnabled: state.notificationsEnabled,
        fcmToken: state.fcmToken,
      }),
    },
  ),
);
