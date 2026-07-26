import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import DashboardPage from './DashboardPage'

// ---------------------------------------------------------------------------
// MSW server with a default successful dashboard handler.
// Tests that need different responses use server.use() to override.
// ---------------------------------------------------------------------------
const defaultHandler = http.get('/api/stats/dashboard', () => {
  return HttpResponse.json({
    dailyPvUv: [
      { date: '2025-06-10', pv: 1240, uv: 423 },
      { date: '2025-06-11', pv: 1380, uv: 456 },
      { date: '2025-06-12', pv: 1120, uv: 398 },
    ],
    apiCalls: [
      { endpoint: 'GET /api/users', count: 345 },
      { endpoint: 'GET /api/orders', count: 278 },
    ],
    errorRate: 2.3,
    activeUsers: 487,
  })
})

const server = setupServer(defaultHandler)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// ---------------------------------------------------------------------------
// Helper: render DashboardPage inside a MemoryRouter
// ---------------------------------------------------------------------------
function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  )
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('DashboardPage', () => {
  it('renders skeleton cards while loading', () => {
    renderDashboard()
    // Loading skeleton has 4 stat card placeholders with animate-pulse
    const skeletonCards = document.querySelectorAll('.animate-pulse')
    expect(skeletonCards.length).toBeGreaterThanOrEqual(6) // 4 cards + 2 chart placeholders
  })

  it('renders stat card values after successful fetch', async () => {
    renderDashboard()

    await waitFor(() => {
      // The total PV across mock data: 1240 + 1380 + 1120 = 3740
      expect(screen.getByText('3740')).toBeInTheDocument()
      // The total UV: 423 + 456 + 398 = 1277
      expect(screen.getByText('1277')).toBeInTheDocument()
    })

    // Error rate and active users are displayed directly
    expect(screen.getByText('2.3')).toBeInTheDocument()
    expect(screen.getByText('487')).toBeInTheDocument()
  })

  it('renders chart section headings after data loads', async () => {
    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Daily PV / UV')).toBeInTheDocument()
      expect(screen.getByText('API Calls by Endpoint (24h)')).toBeInTheDocument()
    })
  })

  it('shows "No PV/UV data available" when dailyPvUv is empty', async () => {
    server.use(
      http.get('/api/stats/dashboard', () => {
        return HttpResponse.json({
          dailyPvUv: [],
          apiCalls: [
            { endpoint: 'GET /api/users', count: 10 },
          ],
          errorRate: 0,
          activeUsers: 0,
        })
      }),
    )

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('No PV/UV data available')).toBeInTheDocument()
    })
  })

  it('shows "No API call data available" when apiCalls is empty', async () => {
    server.use(
      http.get('/api/stats/dashboard', () => {
        return HttpResponse.json({
          dailyPvUv: [
            { date: '2025-06-10', pv: 10, uv: 5 },
          ],
          apiCalls: [],
          errorRate: 0,
          activeUsers: 0,
        })
      }),
    )

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('No API call data available')).toBeInTheDocument()
    })
  })

  it('renders error state when fetch fails', async () => {
    server.use(
      http.get('/api/stats/dashboard', () => {
        return HttpResponse.json({ message: 'Internal error' }, { status: 500 })
      }),
    )

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard data')).toBeInTheDocument()
      expect(screen.getByText('HTTP 500')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    })
  })

  it('renders error state on network failure', async () => {
    server.use(
      http.get('/api/stats/dashboard', () => {
        return HttpResponse.error()
      }),
    )

    renderDashboard()

    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard data')).toBeInTheDocument()
    })
  })

  it('handles missing dailyPvUv and apiCalls gracefully', async () => {
    server.use(
      http.get('/api/stats/dashboard', () => {
        return HttpResponse.json({
          errorRate: 1.5,
          activeUsers: 100,
        })
      }),
    )

    renderDashboard()

    await waitFor(() => {
      // Stats should render even without chart data
      expect(screen.getByText('1.5')).toBeInTheDocument()
      expect(screen.getByText('100')).toBeInTheDocument()
    })

    // Charts should show empty-state messages
    expect(screen.getByText('No PV/UV data available')).toBeInTheDocument()
    expect(screen.getByText('No API call data available')).toBeInTheDocument()
  })
})
