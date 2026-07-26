import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '../test/test-utils'
import InputField from '../components/InputField'

describe('InputField', () => {
  it('renders an <input> by default', () => {
    render(<InputField label="Full Name" />)
    const input = screen.getByLabelText('Full Name')
    expect(input.tagName).toBe('INPUT')
  })

  it('renders a <textarea> when textarea={true}', () => {
    render(<InputField label="Bio" textarea />)
    const textarea = screen.getByLabelText('Bio')
    expect(textarea.tagName).toBe('TEXTAREA')
  })

  it('generates id from label (lowercased, dashed)', () => {
    render(<InputField label="Full Name" />)
    const input = screen.getByLabelText('Full Name')
    expect(input).toHaveAttribute('id', 'full-name')
  })

  it('generates id for multi-word labels with spaces', () => {
    render(<InputField label="Email Address" />)
    const input = screen.getByLabelText('Email Address')
    expect(input).toHaveAttribute('id', 'email-address')
  })

  it('passes through placeholder prop', () => {
    render(<InputField label="Name" placeholder="Enter your name" />)
    const input = screen.getByPlaceholderText('Enter your name')
    expect(input).toBeInTheDocument()
  })

  it('passes through value and onChange', () => {
    const handleChange = vi.fn()
    render(<InputField label="Name" value="Alice" onChange={handleChange} />)
    const input = screen.getByDisplayValue('Alice')
    expect(input).toBeInTheDocument()
    fireEvent.change(input, { target: { value: 'Bob' } })
    expect(handleChange).toHaveBeenCalled()
  })

  it('sets correct type attribute', () => {
    render(<InputField label="Email" type="email" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('type', 'email')
  })

  it('defaults type to undefined when not specified', () => {
    render(<InputField label="Name" />)
    const input = screen.getByLabelText('Name')
    expect(input.getAttribute('type')).toBeNull()
  })
})
