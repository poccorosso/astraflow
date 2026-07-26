#!/usr/bin/env node
/**
 * Data export CLI script.
 *
 * Usage:
 *   npx tsx scripts/export-data.ts --table=users --format=csv > users.csv
 *   npx tsx scripts/export-data.ts --table=orders --format=json --from=2025-01-01 --to=2025-06-30
 *
 * Supported tables: users, orders, products
 * Supported formats: csv, json
 * Optional --from/--to date filters (inclusive, YYYY-MM-DD format)
 */

/* eslint-disable no-console */

// ---------------------------------------------------------------------------
// Mock data (mirrors shapes from mocks/handlers.js)
// ---------------------------------------------------------------------------

const FIRST_NAMES = [
  'Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Hank', 'Ivy',
  'Jack', 'Kate', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul', 'Quinn', 'Rosa',
  'Sam', 'Tina', 'Uma', 'Vince', 'Wendy', 'Xander', 'Yara', 'Zack',
]
const LAST_NAMES = [
  'Smith', 'Jones', 'Lee', 'Garcia', 'Kim', 'Chen', 'Patel', 'Brown',
  'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris',
]
const ROLES = ['Admin', 'Editor', 'Viewer', 'Manager']
const USER_STATUSES = ['Active', 'Inactive', 'Pending']
const PRODUCTS = [
  'Widget Pro', 'Gadget X', 'Flow Runner', 'Data Sync', 'Cloud Mesh',
  'API Gateway', 'Auth Core', 'Log Stream', 'Metric Hub', 'Alert Engine',
  'Dashboard Kit', 'Report Builder',
]
const CATEGORIES = ['Software', 'Hardware', 'Service', 'Subscription']
const ORDER_STATUSES = ['Completed', 'Processing', 'Shipped', 'Cancelled', 'Refunded']

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// ---------------------------------------------------------------------------
// Data generators
// ---------------------------------------------------------------------------

interface User {
  id: number
  name: string
  email: string
  role: string
  status: string
  joined: string
}

interface Order {
  id: string
  customer: string
  product: string
  amount: number
  status: string
  date: string
}

interface Product {
  id: string
  name: string
  category: string
  price: number
  created: string
}

function generateUsers(count = 53): User[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    email: `user${i + 1}@astraflow.dev`,
    role: pick(ROLES),
    status: pick(USER_STATUSES),
    joined: formatDate(randomDate(new Date('2023-01-01'), new Date('2025-06-01'))),
  }))
}

function generateOrders(count = 53): Order[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `ORD-${String(1001 + i).padStart(5, '0')}`,
    customer: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    product: pick(PRODUCTS),
    amount: Math.round((Math.random() * 990 + 10) * 100) / 100,
    status: pick(ORDER_STATUSES),
    date: formatDate(randomDate(new Date('2024-01-01'), new Date('2025-06-01'))),
  }))
}

function generateProducts(count = 12): Product[] {
  return PRODUCTS.slice(0, count).map((name, i) => ({
    id: `PROD-${String(1001 + i).padStart(5, '0')}`,
    name,
    category: pick(CATEGORIES),
    price: Math.round((Math.random() * 990 + 10) * 100) / 100,
    created: formatDate(randomDate(new Date('2023-06-01'), new Date('2025-01-01'))),
  }))
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toCsvRow(obj: Record<string, unknown>): string {
  return Object.values(obj)
    .map((v) => {
      if (v === null || v === undefined) return ''
      const s = String(v)
      // Wrap in quotes if contains comma, quote, or newline
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`
      }
      return s
    })
    .join(',')
}

function printAsCsv<T extends Record<string, unknown>>(rows: T[]): void {
  if (rows.length === 0) return
  // Print header
  const headers = Object.keys(rows[0])
  console.log(headers.join(','))
  // Print data rows
  for (const row of rows) {
    console.log(toCsvRow(row))
  }
}

function printAsJson<T>(rows: T[]): void {
  console.log(JSON.stringify(rows, null, 2))
}

// ---------------------------------------------------------------------------
// Argument parsing
// ---------------------------------------------------------------------------

interface CliArgs {
  table: 'users' | 'orders' | 'products'
  format: 'csv' | 'json'
  from: string | undefined
  to: string | undefined
}

function parseArgs(argv: string[]): CliArgs {
  const args: Record<string, string> = {}
  for (const arg of argv) {
    const match = arg.match(/^--(\w+)=(.+)$/)
    if (match) {
      args[match[1]] = match[2]
    }
  }

  const table = args.table as CliArgs['table']
  if (!table || !['users', 'orders', 'products'].includes(table)) {
    console.error('Error: --table is required. Valid values: users, orders, products')
    process.exit(1)
  }

  const format = (args.format || 'json') as CliArgs['format']
  if (!['csv', 'json'].includes(format)) {
    console.error('Error: --format must be "csv" or "json"')
    process.exit(1)
  }

  // Validate date filters
  const dateRe = /^\d{4}-\d{2}-\d{2}$/
  if (args.from && !dateRe.test(args.from)) {
    console.error('Error: --from must be YYYY-MM-DD format')
    process.exit(1)
  }
  if (args.to && !dateRe.test(args.to)) {
    console.error('Error: --to must be YYYY-MM-DD format')
    process.exit(1)
  }

  return { table, format, from: args.from, to: args.to }
}

// ---------------------------------------------------------------------------
// Date filtering
// ---------------------------------------------------------------------------

function getDateField<T extends Record<string, unknown>>(row: T): string | undefined {
  if ('joined' in row) return row.joined as string
  if ('date' in row) return row.date as string
  if ('created' in row) return row.created as string
  return undefined
}

function filterByDate<T extends Record<string, unknown>>(
  rows: T[],
  from: string | undefined,
  to: string | undefined,
): T[] {
  if (!from && !to) return rows
  return rows.filter((row) => {
    const dateField = getDateField(row)
    if (!dateField) return true // skip rows without date field
    if (from && dateField < from) return false
    if (to && dateField > to) return false
    return true
  })
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const args = parseArgs(process.argv.slice(2))

  // Generate data
  let rows: Record<string, unknown>[]
  switch (args.table) {
    case 'users':
      rows = generateUsers()
      break
    case 'orders':
      rows = generateOrders()
      break
    case 'products':
      rows = generateProducts()
      break
  }

  // Apply date filter
  rows = filterByDate(rows, args.from, args.to)

  // Output
  if (args.format === 'csv') {
    printAsCsv(rows)
  } else {
    printAsJson(rows)
  }
}

main()
