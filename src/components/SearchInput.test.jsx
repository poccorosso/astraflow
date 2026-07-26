import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '../test/test-utils'
import SearchInput from './SearchInput'

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders with placeholder text', () => {
    render(<SearchInput onChange={vi.fn()} placeholder="Search users…" />)
    expect(screen.getByPlaceholderText('Search users…')).toBeInTheDocument()
  })

  it('renders default placeholder when none provided', () => {
    render(<SearchInput onChange={vi.fn()} />)
    expect(screen.getByPlaceholderText('Search…')).toBeInTheDocument()
  })

  it('shows search icon', () => {
    const { container } = render(<SearchInput onChange={vi.fn()} />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('shows clear button when text is entered', () => {
    render(<SearchInput onChange={vi.fn()} />)
    const input = screen.getByPlaceholderText('Search…')
    fireEvent.change(input, { target: { value: 'test' } })
    expect(screen.getByLabelText('Clear search')).toBeInTheDocument()
  })

  it('hides clear button when input is empty', () => {
    render(<SearchInput onChange={vi.fn()} />)
    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument()
  })

  it('clears input when clear button is clicked', () => {
    const onChange = vi.fn()
    render(<SearchInput onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search…')
    fireEvent.change(input, { target: { value: 'test' } })

    const clearBtn = screen.getByLabelText('Clear search')
    fireEvent.click(clearBtn)

    expect(input).toHaveValue('')
  })

  it('calls onChange with empty string after clear', () => {
    const onChange = vi.fn()
    render(<SearchInput onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search…')
    fireEvent.change(input, { target: { value: 'test' } })

    // Advance past the first debounce
    vi.advanceTimersByTime(300)
    expect(onChange).toHaveBeenCalledWith('test')

    onChange.mockClear()
    fireEvent.click(screen.getByLabelText('Clear search'))
    vi.advanceTimersByTime(300)
    expect(onChange).toHaveBeenCalledWith('')
  })

  it('debounces onChange by 300ms', () => {
    const onChange = vi.fn()
    render(<SearchInput onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search…')

    fireEvent.change(input, { target: { value: 'a' } })
    // Should not fire immediately
    expect(onChange).not.toHaveBeenCalled()

    // Advance 300ms
    vi.advanceTimersByTime(300)
    expect(onChange).toHaveBeenCalledWith('a')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('resets debounce on rapid typing', () => {
    const onChange = vi.fn()
    render(<SearchInput onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search…')

    fireEvent.change(input, { target: { value: 'a' } })
    vi.advanceTimersByTime(200)

    fireEvent.change(input, { target: { value: 'ab' } })
    vi.advanceTimersByTime(200)

    // Only 400ms total — first timer was cancelled, second hasn't fired yet
    expect(onChange).not.toHaveBeenCalled()

    // Advance remaining 100ms for the second timer
    vi.advanceTimersByTime(100)
    expect(onChange).toHaveBeenCalledWith('ab')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('syncs with external value changes', () => {
    const onChange = vi.fn()
    const { rerender } = render(<SearchInput value="initial" onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search…')
    expect(input).toHaveValue('initial')

    rerender(<SearchInput value="updated" onChange={onChange} />)
    expect(input).toHaveValue('updated')
  })
})
