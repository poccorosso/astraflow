import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '../test/test-utils'
import Pagination from './Pagination'

describe('Pagination', () => {
  const defaultProps = {
    page: 1,
    limit: 10,
    total: 100,
    onPageChange: vi.fn(),
    onLimitChange: vi.fn(),
  }

  it('renders results summary', () => {
    render(<Pagination {...defaultProps} />)
    expect(screen.getByText('Showing 1–10 of 100')).toBeInTheDocument()
  })

  it('renders "No results" when total is 0', () => {
    render(<Pagination {...defaultProps} total={0} />)
    expect(screen.getByText('No results')).toBeInTheDocument()
  })

  it('renders correct "Showing" range for last page', () => {
    render(<Pagination {...defaultProps} page={10} total={100} limit={10} />)
    expect(screen.getByText('Showing 91–100 of 100')).toBeInTheDocument()
  })

  it('disables prev button on first page', () => {
    render(<Pagination {...defaultProps} page={1} />)
    const prevBtn = screen.getByLabelText('Previous page')
    expect(prevBtn).toBeDisabled()
  })

  it('disables next button on last page', () => {
    render(<Pagination {...defaultProps} page={10} total={100} limit={10} />)
    const nextBtn = screen.getByLabelText('Next page')
    expect(nextBtn).toBeDisabled()
  })

  it('calls onPageChange when clicking a page number', () => {
    const onPageChange = vi.fn()
    render(<Pagination {...defaultProps} onPageChange={onPageChange} />)
    fireEvent.click(screen.getByText('2'))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('calls onPageChange when clicking next', () => {
    const onPageChange = vi.fn()
    render(<Pagination {...defaultProps} onPageChange={onPageChange} />)
    fireEvent.click(screen.getByLabelText('Next page'))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('calls onPageChange when clicking prev', () => {
    const onPageChange = vi.fn()
    render(<Pagination {...defaultProps} page={3} onPageChange={onPageChange} />)
    fireEvent.click(screen.getByLabelText('Previous page'))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('calls onLimitChange when changing page size', () => {
    const onLimitChange = vi.fn()
    render(<Pagination {...defaultProps} onLimitChange={onLimitChange} />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '25' } })
    expect(onLimitChange).toHaveBeenCalledWith(25)
  })

  it('renders page size selector with 10/25/50 options', () => {
    render(<Pagination {...defaultProps} />)
    const select = screen.getByRole('combobox')
    expect(select).toHaveValue('10')

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(3)
    expect(options[0]).toHaveValue('10')
    expect(options[1]).toHaveValue('25')
    expect(options[2]).toHaveValue('50')
  })

  it('highlights the current page', () => {
    render(<Pagination {...defaultProps} page={3} />)
    const pageBtn = screen.getByText('3')
    expect(pageBtn).toHaveClass('bg-indigo-600')
    expect(pageBtn).toHaveClass('text-white')
  })

  it('renders ellipsis for many pages', () => {
    render(<Pagination {...defaultProps} page={50} total={1000} limit={10} />)
    // Should have ellipsis characters
    const ellipses = screen.getAllByText('…')
    expect(ellipses.length).toBeGreaterThanOrEqual(1)
  })

  it('renders single page when total <= limit', () => {
    render(<Pagination {...defaultProps} total={5} limit={10} />)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.queryByText('2')).not.toBeInTheDocument()
  })
})
