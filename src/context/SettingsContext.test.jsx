import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SettingsProvider, useSettings } from '../context/SettingsContext'

// ---------------------------------------------------------------------------
// deepMerge — extracted for direct testing (same logic as in SettingsContext)
// ---------------------------------------------------------------------------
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

describe('deepMerge', () => {
  it('merges nested objects recursively', () => {
    const base = { a: { b: 1, c: 2 }, d: 3 }
    const override = { a: { b: 99 } }
    const result = deepMerge(base, override)
    expect(result).toEqual({ a: { b: 99, c: 2 }, d: 3 })
  })

  it('replaces arrays instead of deep-merging', () => {
    const base = { arr: [1, 2, 3], x: 1 }
    const override = { arr: [4, 5] }
    const result = deepMerge(base, override)
    expect(result.arr).toEqual([4, 5])
  })

  it('replaces primitives directly', () => {
    const base = { name: 'Alice', count: 10 }
    const override = { name: 'Bob' }
    const result = deepMerge(base, override)
    expect(result.name).toBe('Bob')
    expect(result.count).toBe(10)
  })

  it('handles empty override object', () => {
    const base = { a: 1, b: { c: 2 } }
    const result = deepMerge(base, {})
    expect(result).toEqual({ a: 1, b: { c: 2 } })
    // ensure it is NOT the same reference
    expect(result).not.toBe(base)
  })

  it('handles empty base object', () => {
    const result = deepMerge({}, { a: 1 })
    expect(result).toEqual({ a: 1 })
  })

  it('handles null/undefined values in override by replacing', () => {
    const base = { a: 1, b: 2 }
    const override = { a: null, b: undefined }
    const result = deepMerge(base, override)
    expect(result.a).toBe(null)
    expect(result.b).toBe(undefined)
  })
})

// ---------------------------------------------------------------------------
// SettingsProvider integration
// ---------------------------------------------------------------------------

describe('SettingsProvider', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders children and provides default context values', () => {
    function TestConsumer() {
      const ctx = useSettings()
      return (
        <div>
          <span data-testid="email">{ctx.account.email}</span>
          <span data-testid="name">{ctx.profile.name}</span>
        </div>
      )
    }

    render(
      <SettingsProvider>
        <TestConsumer />
      </SettingsProvider>
    )
    expect(screen.getByTestId('email')).toHaveTextContent('alex@astraflow.dev')
    expect(screen.getByTestId('name')).toHaveTextContent('Alex Astra')
  })

  it('exposes updateAccount and saveAll from context', () => {
    function TestConsumer() {
      const { account, updateAccount, saveAll, isDirty } = useSettings()
      return (
        <div>
          <span data-testid="email">{account.email}</span>
          <button data-testid="update" onClick={() => updateAccount({ email: 'test@test.com' })}>
            Update
          </button>
          <span data-testid="dirty">{String(isDirty('account'))}</span>
        </div>
      )
    }

    render(
      <SettingsProvider>
        <TestConsumer />
      </SettingsProvider>
    )
    expect(screen.getByTestId('dirty')).toHaveTextContent('false')
    screen.getByTestId('update').click()
    expect(screen.getByTestId('dirty')).toHaveTextContent('true')
    expect(screen.getByTestId('email')).toHaveTextContent('test@test.com')
  })
})
