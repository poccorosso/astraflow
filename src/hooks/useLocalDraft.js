import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'astraflow-settings'

function loadFromStorage(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // Deep merge with fallback so new keys always exist
      return deepMerge(fallback, parsed)
    }
  } catch {
    // ignore corrupt data
  }
  return fallback
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // quota exceeded — silently ignore
  }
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

/**
 * useLocalDraft — manages a per-tab draft with dirty tracking and localStorage persistence.
 *
 * @param {object} defaults — the shape to use if nothing is persisted
 * @returns {{
 *   saved: object,
 *   draft: object,
 *   dirty: Set<string>,
 *   updateSection: (section: string, partial: object) => void,
 *   saveAll: () => void,
 *   resetTab: (section: string) => void,
 *   isDirty: (section: string) => boolean,
 *   lastSaved: string | null,
 * }}
 */
export default function useLocalDraft(defaults) {
  const [saved, setSaved] = useState(() => loadFromStorage(defaults))
  const [draft, setDraft] = useState(() => loadFromStorage(defaults))
  const [dirty, setDirty] = useState(() => new Set())
  const [lastSaved, setLastSaved] = useState(null)

  // When defaults change shape at dev time, make sure saved/draft pick up new keys
  useEffect(() => {
    setSaved(prev => deepMerge(defaults, prev))
    setDraft(prev => deepMerge(defaults, prev))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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

  return {
    saved,
    draft,
    dirty,
    updateSection,
    saveAll,
    resetTab,
    isDirty,
    lastSaved,
  }
}
