import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '../test/test-utils'
import ToggleSwitch from '../components/ToggleSwitch'

describe('ToggleSwitch', () => {
  it('has role="switch"', () => {
    render(<ToggleSwitch checked={false} onChange={() => {}} />)
    expect(screen.getByRole('switch')).toBeInTheDocument()
  })

  it('sets aria-checked="true" when checked', () => {
    render(<ToggleSwitch checked={true} onChange={() => {}} />)
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  })

  it('sets aria-checked="false" when not checked', () => {
    render(<ToggleSwitch checked={false} onChange={() => {}} />)
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('applies indigo bg when checked', () => {
    render(<ToggleSwitch checked={true} onChange={() => {}} />)
    const btn = screen.getByRole('switch')
    expect(btn.className).toContain('bg-indigo-600')
  })

  it('applies gray bg when not checked', () => {
    render(<ToggleSwitch checked={false} onChange={() => {}} />)
    const btn = screen.getByRole('switch')
    expect(btn.className).toContain('bg-gray-200')
  })

  it('fires onChange with toggled value on click', () => {
    const handleChange = vi.fn()
    render(<ToggleSwitch checked={false} onChange={handleChange} />)
    fireEvent.click(screen.getByRole('switch'))
    expect(handleChange).toHaveBeenCalledWith(true)
  })

  it('fires onChange with false when currently checked', () => {
    const handleChange = vi.fn()
    render(<ToggleSwitch checked={true} onChange={handleChange} />)
    fireEvent.click(screen.getByRole('switch'))
    expect(handleChange).toHaveBeenCalledWith(false)
  })
})
