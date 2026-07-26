import { describe, it, expect } from 'vitest'
import { render, screen } from '../test/test-utils'
import Avatar from '../components/Avatar'

describe('Avatar', () => {
  it('renders an img when src is provided', () => {
    render(<Avatar src="https://example.com/pic.jpg" name="Alex Astra" />)
    const img = screen.getByRole('img')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', 'https://example.com/pic.jpg')
    expect(img).toHaveAttribute('alt', 'Alex Astra')
  })

  it('renders initials fallback when src is empty', () => {
    render(<Avatar src={null} name="Alex Astra" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('AA')).toBeInTheDocument()
  })

  it('renders single initial for single-word name', () => {
    render(<Avatar name="Mona" />)
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('handles empty name without crashing', () => {
    const { container } = render(<Avatar name="" />)
    // Should render the wrapper element without throwing
    const wrapper = container.querySelector('.relative.inline-flex')
    expect(wrapper).toBeInTheDocument()
    // The initials span should exist with empty text content
    const spans = container.querySelectorAll('span')
    expect(spans.length).toBe(1)
  })

  it('shows green dot for status="online"', () => {
    render(<Avatar name="Alex" status="online" />)
    const dot = document.querySelector('.bg-emerald-400')
    expect(dot).toBeInTheDocument()
  })

  it('shows gray dot for status="offline"', () => {
    render(<Avatar name="Alex" status="offline" />)
    const dot = document.querySelector('.bg-gray-300')
    expect(dot).toBeInTheDocument()
  })

  it('does not render status dot when status is null', () => {
    render(<Avatar name="Alex" status={null} />)
    expect(document.querySelector('.bg-emerald-400')).not.toBeInTheDocument()
    expect(document.querySelector('.bg-gray-300')).not.toBeInTheDocument()
  })

  it('applies custom size', () => {
    render(<Avatar name="Alex" size={80} />)
    const wrapper = document.querySelector('.relative.inline-flex')
    expect(wrapper).toHaveStyle({ width: '80px', height: '80px' })
  })

  it('applies custom className', () => {
    render(<Avatar name="Alex" className="my-custom-class" />)
    const wrapper = document.querySelector('.relative.inline-flex')
    expect(wrapper).toHaveClass('my-custom-class')
  })

  it('defaults to size 40 when not specified', () => {
    render(<Avatar name="Alex" />)
    const wrapper = document.querySelector('.relative.inline-flex')
    expect(wrapper).toHaveStyle({ width: '40px', height: '40px' })
  })
})
