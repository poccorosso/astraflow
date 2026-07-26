import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
)

const CHART_COLORS = {
  indigo: 'rgba(99, 102, 241, 1)',
  indigoLight: 'rgba(99, 102, 241, 0.2)',
  emerald: 'rgba(16, 185, 129, 1)',
  emeraldLight: 'rgba(16, 185, 129, 0.2)',
  amber: 'rgba(245, 158, 11, 1)',
  amberLight: 'rgba(245, 158, 11, 0.2)',
}

/**
 * StatCard — compact metric tile with label, value, and optional change indicator.
 */
function StatCard({ label, value, unit, change, loading }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-3 w-20 rounded bg-gray-200" />
          <div className="h-7 w-24 rounded bg-gray-200" />
        </div>
      ) : (
        <>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {value}{unit && <span className="ml-0.5 text-sm font-normal text-gray-500">{unit}</span>}
          </p>
          {change !== undefined && (
            <p className={`mt-1 text-xs font-medium ${change >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
            </p>
          )}
        </>
      )}
    </div>
  )
}

/**
 * DashboardPage — statistics overview at /dashboard.
 * Fetches data from /api/stats/dashboard and renders 4 stat cards plus Chart.js visualisations.
 */
export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/stats/dashboard')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        if (!cancelled) setData(json)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [])

  /* ---- Derived chart configs (data-dependent) ---- */

  const pvUvChart = data?.dailyPvUv?.length
    ? {
        labels: data.dailyPvUv.map(d => d.date),
        datasets: [
          {
            label: 'PV',
            data: data.dailyPvUv.map(d => d.pv),
            borderColor: CHART_COLORS.indigo,
            backgroundColor: CHART_COLORS.indigoLight,
            fill: true,
            tension: 0.3,
            yAxisID: 'y',
          },
          {
            label: 'UV',
            data: data.dailyPvUv.map(d => d.uv),
            borderColor: CHART_COLORS.emerald,
            backgroundColor: CHART_COLORS.emeraldLight,
            fill: true,
            tension: 0.3,
            yAxisID: 'y',
          },
        ],
      }
    : null

  const apiChart = data?.apiCalls?.length
    ? {
        labels: data.apiCalls.map(d => d.endpoint),
        datasets: [
          {
            label: 'Calls (last 24h)',
            data: data.apiCalls.map(d => d.count),
            backgroundColor: CHART_COLORS.indigo,
            borderRadius: 4,
          },
        ],
      }
    : null

  const errorRate = data?.errorRate ?? 0
  const activeUsers = data?.activeUsers ?? 0

  /* ---- Shared chart options ---- */
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } },
    },
  }

  const barOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      y: { grid: { display: false } },
    },
  }

  /* ---- Loading state ---- */
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Skeleton stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <StatCard key={i} loading />)}
        </div>
        {/* Skeleton charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {[1, 2].map(i => (
            <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-6">
              <div className="h-4 w-32 rounded bg-gray-200 mb-4" />
              <div className="h-64 rounded bg-gray-100" />
            </div>
          ))}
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
        <p className="text-sm font-medium text-red-700">Failed to load dashboard data</p>
        <p className="mt-1 text-xs text-red-500">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  /* ---- Loaded state ---- */
  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Daily PV" value={pvUvChart ? pvUvChart.datasets[0].data.reduce((a, b) => a + b, 0) : '-'} />
        <StatCard label="Daily UV" value={pvUvChart ? pvUvChart.datasets[1].data.reduce((a, b) => a + b, 0) : '-'} />
        <StatCard label="Error Rate" value={errorRate} unit="%" />
        <StatCard label="Active Users" value={activeUsers} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* PV / UV line chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Daily PV / UV</h3>
          {pvUvChart ? (
            <div className="h-72">
              <Line data={pvUvChart} options={lineOptions} />
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-gray-400">No PV/UV data available</p>
          )}
        </div>

        {/* API calls bar chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">API Calls by Endpoint (24h)</h3>
          {apiChart ? (
            <div className="h-72">
              <Bar data={apiChart} options={barOptions} />
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-gray-400">No API call data available</p>
          )}
        </div>
      </div>
    </div>
  )
}
