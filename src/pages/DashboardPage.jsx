import { useState, useEffect, useCallback } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { fetchDashboardStats } from '../api/stats'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
)

const PV_COLOR = '#6366f1' // indigo-500
const UV_COLOR = '#10b981' // emerald-500
const BAR_COLOR = 'rgba(129, 140, 248, 0.7)' // indigo-400

/**
 * Statistics dashboard page at /dashboard.
 *
 * Shows daily PV/UV (from access log), API call count by endpoint
 * (last 24h), error rate percentage and active users count.
 * Charts are rendered with Chart.js via react-chartjs-2.
 */
export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setStats(await fetchDashboardStats())
    } catch (err) {
      setError(err.message)
      setStats(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  /* ---- Loading skeleton ---- */
  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 rounded-xl border border-gray-200 bg-white p-6">
              <div className="h-3 w-24 rounded bg-gray-200" />
              <div className="mt-3 h-6 w-16 rounded bg-gray-200" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-72 rounded-xl border border-gray-200 bg-white" />
          <div className="h-72 rounded-xl border border-gray-200 bg-white" />
        </div>
      </div>
    )
  }

  /* ---- Error state ---- */
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-12 text-center">
        <svg className="mb-3 h-10 w-10 text-red-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <p className="text-sm font-medium text-red-700">Failed to load dashboard stats</p>
        <p className="mt-1 text-xs text-red-500">{error}</p>
        <button onClick={load} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors">
          Retry
        </button>
      </div>
    )
  }

  /* ---- Loaded state ---- */
  const { dailyPvUv, apiCalls, errorRate, activeUsers } = stats
  const totalPv = dailyPvUv.reduce((sum, day) => sum + day.pv, 0)
  const totalUv = dailyPvUv.reduce((sum, day) => sum + day.uv, 0)

  const pvUvData = {
    labels: dailyPvUv.map(day => day.date),
    datasets: [
      {
        label: 'PV',
        data: dailyPvUv.map(day => day.pv),
        borderColor: PV_COLOR,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.3,
      },
      {
        label: 'UV',
        data: dailyPvUv.map(day => day.uv),
        borderColor: UV_COLOR,
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
      },
    ],
  }

  const apiCallsData = {
    labels: apiCalls.map(item => item.endpoint),
    datasets: [
      {
        label: 'API calls',
        data: apiCalls.map(item => item.count),
        backgroundColor: BAR_COLOR,
        borderColor: PV_COLOR,
        borderWidth: 1,
      },
    ],
  }

  return (
    <div className="space-y-4">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Active Users</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{activeUsers.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Error Rate</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{errorRate}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Total PV</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{totalPv.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Total UV</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{totalUv.toLocaleString()}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">Daily PV / UV</h2>
          <div className="h-72">
            <Line
              data={pvUvData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top' } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">API Calls by Endpoint (last 24h)</h2>
          <div className="h-72">
            <Bar
              data={apiCallsData}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { x: { beginAtZero: true } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
