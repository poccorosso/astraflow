import { http, HttpResponse } from 'msw'
import { auditLog } from '../lib/auditLog.js'

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const ROLES = ['Admin', 'Editor', 'Viewer', 'Manager']
const STATUSES = ['Active', 'Inactive', 'Pending']
const FIRST_NAMES = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Hank', 'Ivy', 'Jack',
  'Kate', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul', 'Quinn', 'Rosa', 'Sam', 'Tina',
  'Uma', 'Vince', 'Wendy', 'Xander', 'Yara', 'Zack', 'Amy', 'Ben', 'Chloe', 'Dan']
const LAST_NAMES = ['Smith', 'Jones', 'Lee', 'Garcia', 'Kim', 'Chen', 'Patel', 'Brown', 'Wilson', 'Taylor',
  'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Moore', 'Allen', 'Clark']

const PRODUCTS = ['Widget Pro', 'Gadget X', 'Flow Runner', 'Data Sync', 'Cloud Mesh', 'API Gateway',
  'Auth Core', 'Log Stream', 'Metric Hub', 'Alert Engine', 'Dashboard Kit', 'Report Builder']
const ORDER_STATUSES = ['Completed', 'Processing', 'Shipped', 'Cancelled', 'Refunded']

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

const mockUsers = Array.from({ length: 53 }, (_, i) => ({
  id: i + 1,
  name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
  email: `user${i + 1}@astraflow.dev`,
  role: pick(ROLES),
  status: pick(STATUSES),
  avatar: null,
  joined: randomDate(new Date('2023-01-01'), new Date('2025-06-01')).toISOString().slice(0, 10),
}))

const mockOrders = Array.from({ length: 53 }, (_, i) => ({
  id: `ORD-${String(1001 + i).padStart(5, '0')}`,
  customer: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
  product: pick(PRODUCTS),
  amount: Math.round((Math.random() * 990 + 10) * 100) / 100,
  status: pick(ORDER_STATUSES),
  date: randomDate(new Date('2024-01-01'), new Date('2025-06-01')).toISOString().slice(0, 10),
}))

// ---------------------------------------------------------------------------
// Paginate + search helper
// ---------------------------------------------------------------------------

function paginate(list, page, limit, query, searchFields) {
  let filtered = list
  if (query) {
    const q = query.toLowerCase()
    filtered = list.filter(item =>
      searchFields.some(field => String(item[field]).toLowerCase().includes(q))
    )
  }

  const total = filtered.length
  const start = (page - 1) * limit
  const data = filtered.slice(start, start + limit)

  return { data, total, page, limit }
}

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

/** @type {import('msw').HttpHandler[]} */
export const handlers = [
  http.get('/api/admin/users', ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const limit = parseInt(url.searchParams.get('limit') || '10', 10)
    const q = url.searchParams.get('q') || ''

    return HttpResponse.json(paginate(mockUsers, page, limit, q, ['name', 'email', 'role']))
  }),

  http.get('/api/admin/orders', ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const limit = parseInt(url.searchParams.get('limit') || '10', 10)
    const q = url.searchParams.get('q') || ''

    return HttpResponse.json(paginate(mockOrders, page, limit, q, ['id', 'customer', 'product']))
  }),

  // ---- Admin mutations (audit-logged) ----

  http.put('/api/admin/users/:id', async ({ params, request }) => {
    const id = Number(params.id)
    const body = await request.json()
    const idx = mockUsers.findIndex(u => u.id === id)
    if (idx === -1) return HttpResponse.json({ error: 'User not found' }, { status: 404 })

    // Update user fields
    mockUsers[idx] = { ...mockUsers[idx], ...body }

    auditLog({
      userId: '00000000-0000-0000-0000-000000000001',
      action: 'user.update',
      target: String(id),
      detail: body,
    })

    return HttpResponse.json(mockUsers[idx])
  }),

  http.delete('/api/admin/users/:id', ({ params }) => {
    const id = Number(params.id)
    const idx = mockUsers.findIndex(u => u.id === id)
    if (idx === -1) return HttpResponse.json({ error: 'User not found' }, { status: 404 })

    const [removed] = mockUsers.splice(idx, 1)

    auditLog({
      userId: '00000000-0000-0000-0000-000000000001',
      action: 'user.delete',
      target: String(id),
      detail: { name: removed.name, email: removed.email },
    })

    return HttpResponse.json({ success: true })
  }),

  http.put('/api/admin/config', async ({ request }) => {
    const body = await request.json()

    auditLog({
      userId: '00000000-0000-0000-0000-000000000001',
      action: 'config.update',
      target: null,
      detail: body,
    })

    return HttpResponse.json({ success: true })
  }),

  // ---- Dashboard stats ----
  http.get('/api/stats/dashboard', () => {
    return HttpResponse.json({
      dailyPvUv: [
        { date: '2025-06-10', pv: 1240, uv: 423 },
        { date: '2025-06-11', pv: 1380, uv: 456 },
        { date: '2025-06-12', pv: 1120, uv: 398 },
        { date: '2025-06-13', pv: 1560, uv: 512 },
        { date: '2025-06-14', pv: 1420, uv: 478 },
        { date: '2025-06-15', pv: 1180, uv: 401 },
        { date: '2025-06-16', pv: 1690, uv: 534 },
      ],
      apiCalls: [
        { endpoint: 'GET /api/users', count: 345 },
        { endpoint: 'GET /api/orders', count: 278 },
        { endpoint: 'POST /api/auth', count: 198 },
        { endpoint: 'GET /api/products', count: 156 },
        { endpoint: 'PUT /api/settings', count: 89 },
      ],
      errorRate: 2.3,
      activeUsers: 487,
    })
  }),
]
