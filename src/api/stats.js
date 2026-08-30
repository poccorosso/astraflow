/**
 * API client for dashboard statistics.
 *
 * Fetches aggregated stats for the /dashboard page:
 * daily PV/UV (from access log), API call counts by endpoint,
 * error rate percentage and active users count.
 */

const API_BASE = '/api/stats'

/**
 * @returns {Promise<{
 *   dailyPvUv: Array<{ date: string, pv: number, uv: number }>,
 *   apiCalls: Array<{ endpoint: string, count: number }>,
 *   errorRate: number,
 *   activeUsers: number,
 * }>}
 */
export async function fetchDashboardStats() {
  const url = new URL(`${API_BASE}/dashboard`, window.location.origin)

  const res = await fetch(url.pathname)
  if (!res.ok) throw new Error(`Failed to fetch dashboard stats (HTTP ${res.status})`)
  return res.json()
}
