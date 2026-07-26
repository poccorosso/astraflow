import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '../test/test-utils'
import AccountTab from '../pages/tabs/AccountTab'
import { SettingsProvider } from '../context/SettingsContext'
import { MemoryRouter } from 'react-router-dom'

// ---------------------------------------------------------------------------
// passwordStrength — extracted for direct testing (same logic as in AccountTab)
// ---------------------------------------------------------------------------
function passwordStrength(pw) {
  if (!pw) return { score: 0, label: 'None', color: 'bg-gray-200' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-400' }
  if (score <= 3) return { score, label: 'Medium', color: 'bg-amber-400' }
  return { score, label: 'Strong', color: 'bg-emerald-500' }
}

describe('passwordStrength', () => {
  it('empty string returns score 0, "None", gray', () => {
    const result = passwordStrength('')
    expect(result).toEqual({ score: 0, label: 'None', color: 'bg-gray-200' })
  })

  it('falsy input returns "None"', () => {
    expect(passwordStrength(null).label).toBe('None')
    expect(passwordStrength(undefined).label).toBe('None')
  })

  it('short password (<8 chars) is "Weak" (score ≤1)', () => {
    const result = passwordStrength('abc')
    expect(result.label).toBe('Weak')
    expect(result.score).toBeLessThanOrEqual(1)
  })

  it('>=8 chars but simple is "Weak"', () => {
    const result = passwordStrength('abcdefgh')
    expect(result.label).toBe('Weak')
    expect(result.score).toBe(1) // only length >=8
  })

  it('>=8 chars with mixed case + digits => "Medium" (score 2-3)', () => {
    const result = passwordStrength('Abcdefg1')
    expect(result.label).toBe('Medium')
    expect(result.score).toBeGreaterThanOrEqual(2)
    expect(result.score).toBeLessThanOrEqual(3)
  })

  it('>=12 chars, mixed case + digits + special => "Strong" (score 4-5)', () => {
    const result = passwordStrength('Abcdefgh123!@')
    expect(result.label).toBe('Strong')
    expect(result.score).toBeGreaterThanOrEqual(4)
    expect(result.color).toBe('bg-emerald-500')
  })

  it('score maxes out at 5', () => {
    const result = passwordStrength('Abcdefgh123!@Extra')
    expect(result.score).toBe(5)
  })
})

// ---------------------------------------------------------------------------
// AccountTab integration tests
// ---------------------------------------------------------------------------

function renderAccountTab() {
  return render(
    <MemoryRouter>
      <SettingsProvider>
        <AccountTab />
      </SettingsProvider>
    </MemoryRouter>
  )
}

describe('AccountTab', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders the email section', () => {
    renderAccountTab()
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('shows verified badge', () => {
    renderAccountTab()
    expect(screen.getByText(/Verified/)).toBeInTheDocument()
  })

  it('renders the password section', () => {
    renderAccountTab()
    expect(screen.getByText('Password')).toBeInTheDocument()
  })

  it('renders Danger Zone section', () => {
    renderAccountTab()
    expect(screen.getByText('Danger Zone')).toBeInTheDocument()
    expect(screen.getByText('Delete Account')).toBeInTheDocument()
  })

  it('has a disabled Save button initially (no changes)', () => {
    renderAccountTab()
    const saveBtn = screen.getByText('Save Changes')
    expect(saveBtn).toBeDisabled()
  })

  it('enables Save button when email is changed', () => {
    renderAccountTab()
    const emailInput = screen.getByLabelText('Email Address')
    fireEvent.change(emailInput, { target: { value: 'new@test.com' } })
    const saveBtn = screen.getByText('Save Changes')
    expect(saveBtn).not.toBeDisabled()
  })

  it('shows strength indicator when password is typed', async () => {
    renderAccountTab()
    const pwInput = screen.getByPlaceholderText('Leave blank to keep current')
    fireEvent.change(pwInput, { target: { value: 'weak' } })
    expect(screen.getByText('Weak')).toBeInTheDocument()
  })

  it('opens delete confirmation modal', async () => {
    renderAccountTab()
    const deleteBtn = screen.getByText('Delete Account')
    fireEvent.click(deleteBtn)
    expect(screen.getByText('Delete Account')).toBeTruthy() // modal title
    // The modal title and button both say "Delete Account" - check for the message
    expect(screen.getByText(/This action is irreversible/)).toBeInTheDocument()
  })

  it('closes delete modal on cancel', async () => {
    renderAccountTab()
    fireEvent.click(screen.getByText('Delete Account'))
    const cancelBtns = screen.getAllByText('Cancel')
    fireEvent.click(cancelBtns[0]) // modal cancel button
    // modal should be closed
    await new Promise(r => setTimeout(r, 50))
    expect(screen.queryByText(/This action is irreversible/)).not.toBeInTheDocument()
  })
})
