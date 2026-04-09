"use client"

import { useLocalStorage } from './use-local-storage'
import type { AppSettings } from '@/lib/types'

const defaultSettings: AppSettings = {
  lateThreshold: '09:00',
}

export function useSettings() {
  const [settings, setSettings, isLoaded] = useLocalStorage<AppSettings>('settings', defaultSettings)

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }))
  }

  return {
    settings,
    isLoaded,
    updateSettings,
  }
}
