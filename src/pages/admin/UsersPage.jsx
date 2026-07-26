import { useState, useEffect, useCallback } from 'react'
import { fetchUsers } from '../../api/admin'
import SearchInput from '../../components/SearchInput'
import Pagination from '../../components/Pagination'
import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'

const STATUS_VARIANT = {
  Active: 'success',
  Inactive: 'error',
  Pending: 'warning',
}

/**
 * Admin Users list page at /admin/users.
 * Supports pagination (with page-size selector) and debounced search.
 */
export default function UsersPage() {
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchUsers({ page, limit, q: query })
      setData(res.data)
      setTotal(res.total)
    } catch (err) {
      setError(err.message)
      setData([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [page, limit, query])

  useEffect(() => {
    load()
  }, [load])

  // Reset to page 1 when query or limit changes
  const handleQueryChange = (q) => {
    setQuery(q)
    setPage(1)
  }

  const handleLimitChange = (l) => {
    setLimit(l)
    setPage(1)
  }

  /* ---- Loading skeleton ---- */
  if (loading && data.length === 0) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-full max-w-xs rounded-lg bg-gray-200" />
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded bg-gray-200" />
                  <div className="h-3 w-48 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ---- Error state ---- */
  if (error && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-12 text-center">
        <svg className="mb-3 h-10 w-10 text-red-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <p className="text-sm font-medium text-red-700">Failed to load users</p>
        <p className="mt-1 text-xs text-red-500">{error}</p>
        <button onClick={load} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors">
          Retry
        </button>
      </div>
    )
  }

  /* ---- Loaded state ---- */
  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="max-w-xs">
        <SearchInput value={query} onChange={handleQueryChange} placeholder="Search users…" />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="px-4 py-3 font-medium text-gray-500">User</th>
              <th className="px-4 py-3 font-medium text-gray-500">Email</th>
              <th className="px-4 py-3 font-medium text-gray-500">Role</th>
              <th className="px-4 py-3 font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 font-medium text-gray-500">Joined</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400">
                  {query ? 'No users match your search.' : 'No users found.'}
                </td>
              </tr>
            ) : (
              data.map(user => (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} size={32} />
                      <span className="font-medium text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{user.email}</td>
                  <td className="px-4 py-3 text-gray-700">{user.role}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[user.status] || 'info'}>{user.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{user.joined}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
      />
    </div>
  )
}
