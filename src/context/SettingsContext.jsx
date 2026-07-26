import { createContext, useContext, useState, useCallback } from 'react'

const SettingsContext = createContext()

const STORAGE_KEY = 'astraflow-settings'

const defaults = {
  profile: {
    name: 'Alex Astra',
    displayName: 'alexa',
    bio: 'Building Astraflow.',
    avatar: null,
    cover: null,
    social: [],
  },
  account: { email: 'alex@astraflow.dev' },
  prefs: {
    darkMode: false,
    language: 'en',
    timezone: 'UTC',
    fontSize: 'base',
    reducedMotion: false,
  },
  notifs: {
    mentions: { email: true, push: true, sms: false },
    comments: { email: false, push: false, sms: false },
    releases: { email: false, push: false, sms: false },
    security_alerts: { email: true, push: true, sms: false },
  },
  security: {
    twoFactor: false,
    sessions: [
      { device: 'Chrome on macOS', ip: '203.0.113.42', lastActive: '2025-01-15T08:30:00Z', current: true },
    ],
  },
}

function deepMerge(base, override) {
  const result = { ...base }
  for (const key of Object.keys(override)) {
    if (
      override[key] &&
      typeof override[key] === 'object' &&
      !Array.isArray(override[key]) &&
      base[key] &&
      typeof base[key] === 'object' &&
      !Array.isArray(base[key])
    ) {
      result[key] = deepMerge(base[key], override[key])
    } else {
      result[key] = override[key]
    }
  }
  return result
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return deepMerge(defaults, JSON.parse(raw))
    }
  } catch { /* ignore */ }
  return defaults
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch { /* ignore */ }
}

export function SettingsProvider({ children }) {
  const [saved, setSaved] = useState(loadFromStorage)
  const [draft, setDraft] = useState(loadFromStorage)
  const [dirty, setDirty] = useState(() => new Set())
  const [lastSaved, setLastSaved] = useState(null)
  const [toast, setToast] = useState(null) // { message, type }

  const isDirty = useCallback((section) => dirty.has(section), [dirty])

  const updateSection = useCallback((section, partial) => {
    setDraft(prev => ({
      ...prev,
      [section]: Array.isArray(partial)
        ? partial
        : { ...prev[section], ...partial },
    }))
    setDirty(prev => {
      const next = new Set(prev)
      next.add(section)
      return next
    })
  }, [])

  const saveAll = useCallback(() => {
    setSaved(draft)
    saveToStorage(draft)
    setDirty(new Set())
    setLastSaved(new Date().toISOString())
    setToast({ message: 'Settings saved successfully', type: 'success' })
    setTimeout(() => setToast(null), 3000)
  }, [draft])

  const resetTab = useCallback((section) => {
    setDraft(prev => ({
      ...prev,
      [section]: Array.isArray(saved[section])
        ? [...saved[section]]
        : { ...saved[section] },
    }))
    setDirty(prev => {
      const next = new Set(prev)
      next.delete(section)
      return next
    })
  }, [saved])

  const clearToast = useCallback(() => setToast(null), [])

  // Section-specific updaters that use the unified updateSection
  const updateProfile = useCallback(v => updateSection('profile', v), [updateSection])
  const updateAccount = useCallback(v => updateSection('account', v), [updateSection])
  const updatePrefs = useCallback(v => updateSection('prefs', v), [updateSection])
  const updateSecurity = useCallback(v => updateSection('security', v), [updateSection])
  const updateNotifs = useCallback((event, channel, value) => {
    setDraft(prev => ({
      ...prev,
      notifs: {
        ...prev.notifs,
        [event]: { ...(prev.notifs[event] || {}), [channel]: value },
      },
    }))
    setDirty(prev => {
      const next = new Set(prev)
      next.add('notifs')
      return next
    })
  }, [])

  return (
    <SettingsContext.Provider
      value={{
        // Current working state (what tabs read)
        profile: draft.profile,
        account: draft.account,
        prefs: draft.prefs,
        notifs: draft.notifs,
        security: draft.security,

        // Updaters
        updateProfile,
        updateAccount,
        updatePrefs,
        updateSecurity,
        updateNotifs,

        // Dirty-state management
        dirty,
        isDirty,
        saveAll,
        resetTab,
        lastSaved,

        // Toast
        toast,
        clearToast,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
