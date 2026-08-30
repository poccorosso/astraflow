import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../test/test-utils'
import DashboardPage from './DashboardPage'

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="pv-uv-chart" />,
  Bar: () => <div data-testid="api-calls-chart" />,
}))

const mockStats = {
  dailyPvUv: [
    { date: '2025-06-10', pv: 1240, uv: 423 },
    { date: '2025-06-11', pv: 1380, uv: 456 },
  ],
  apiCalls: [
    { endpoint: 'GET /api/users', count: 345 },
    { endpoint: 'POST /api/auth', count: 198 },
  ],
  errorRate: 2.3,
  activeUsers: 487,
}

vi.mock('../api/stats', () => ({
  fetchDashboardStats: vi.fn(),
}))

import { fetchDashboardStats } from '../api/stats'

describe('DashboardPage', () => {
  beforeEach(() => {
    fetchDashboardStats.mockReset()
    fetchDashboardStats.mockResolvedValue(mockStats)
  })

  it('renders stat cards with active users and error rate', async () => {
    render(<DashboardPage />)
    expect(await screen.findByText('487')).toBeInTheDocument()
    expect(screen.getByText('Active Users')).toBeInTheDocument()
    expect(screen.getByText('2.3%')).toBeInTheDocument()
    expect(screen.getByText('Error Rate')).toBeInTheDocument()
  })

  it('renders total PV and UV from daily access log data', async () => {
    render(<DashboardPage />)
    expect(await screen.findByText('2,620')).toBeInTheDocument() // 1240 + 1380
    expect(screen.getByText('879')).toBeInTheDocument() // 423 + 456
  })

  it('renders both charts', async () => {
    render(<DashboardPage />)
    expect(await screen.findByTestId('pv-uv-chart')).toBeInTheDocument()
    expect(screen.getByTestId('api-calls-chart')).toBeInTheDocument()
  })

  it('shows error state and retries on failure', async () => {
    fetchDashboardStats.mockRejectedValueOnce(new Error('Network error'))
    render(<DashboardPage />)

    expect(await screen.findByText('Failed to load dashboard stats')).toBeInTheDocument()

    fetchDashboardStats.mockResolvedValueOnce(mockStats)
    screen.getByRole('button', { name: 'Retry' }).click()

    expect(await screen.findByText('487')).toBeInTheDocument()
  })
})
