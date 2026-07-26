import { describe, it, expect } from 'vitest'
import { render, screen } from '../test/test-utils'
import Badge from '../components/Badge'

describe('Badge', () => {
  it('renders children text', () => {
    render(<Badge>Active</Badge>)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('has "info" variant (default) with indigo styles', () => {
    render(<Badge>Info</Badge>)
    const badge = screen.getByText('Info')
    expect(badge).toHaveClass('bg-indigo-50')
    expect(badge).toHaveClass('text-indigo-700')
  })

  it('has "success" variant with emerald styles', () => {
    render(<Badge variant="success">OK</Badge>)
    const badge = screen.getByText('OK')
    expect(badge).toHaveClass('bg-emerald-50')
    expect(badge).toHaveClass('text-emerald-700')
  })

  it('has "warning" variant with amber styles', () => {
    render(<Badge variant="warning">Warn</Badge>)
    const badge = screen.getByText('Warn')
    expect(badge).toHaveClass('bg-amber-50')
    expect(badge).toHaveClass('text-amber-700')
  })

  it('has "error" variant with red styles', () => {
    render(<Badge variant="error">Error</Badge>)
    const badge = screen.getByText('Error')
    expect(badge).toHaveClass('bg-red-50')
    expect(badge).toHaveClass('text-red-700')
  })

  it('appends custom className', () => {
    render(<Badge className="extra">Test</Badge>)
    const badge = screen.getByText('Test')
    expect(badge).toHaveClass('extra')
  })

  it('renders React nodes as children', () => {
    render(<Badge><span data-testid="inner">Nested</span></Badge>)
    expect(screen.getByTestId('inner')).toHaveTextContent('Nested')
  })
})
