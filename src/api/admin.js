/**
 * API client for admin list pages.
 *
 * Each endpoint accepts { page, limit, q } and returns
 * { data: T[], total: number, page: number, limit: number }
 *
 * @template T
 * @typedef {{ data: T[], total: number, page: number, limit: number }} PaginatedResponse
 */

const API_BASE = '/api/admin'

/**
 * @param {{ page?: number, limit?: number, q?: string }} [params]
 * @returns {Promise<PaginatedResponse<{id: number, name: string, email: string, role: string, status: string, avatar: string|null, joined: string}>>}
 */
export async function fetchUsers(params = {}) {
  const { page = 1, limit = 10, q = '' } = params
  const url = new URL(`${API_BASE}/users`, window.location.origin)
  url.searchParams.set('page', String(page))
  url.searchParams.set('limit', String(limit))
  if (q) url.searchParams.set('q', q)

  const res = await fetch(url.pathname + url.search)
  if (!res.ok) throw new Error(`Failed to fetch users (HTTP ${res.status})`)
  return res.json()
}

/**
 * @param {{ page?: number, limit?: number, q?: string }} [params]
 * @returns {Promise<PaginatedResponse<{id: string, customer: string, product: string, amount: number, status: string, date: string}>>}
 */
export async function fetchOrders(params = {}) {
  const { page = 1, limit = 10, q = '' } = params
  const url = new URL(`${API_BASE}/orders`, window.location.origin)
  url.searchParams.set('page', String(page))
  url.searchParams.set('limit', String(limit))
  if (q) url.searchParams.set('q', q)

  const res = await fetch(url.pathname + url.search)
  if (!res.ok) throw new Error(`Failed to fetch orders (HTTP ${res.status})`)
  return res.json()
}
