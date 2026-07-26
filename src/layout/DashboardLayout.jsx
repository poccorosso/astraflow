import { Outlet, useLocation } from 'react-router-dom'
import DashboardSidebar from './DashboardSidebar'
import { useSettings } from '../context/SettingsContext'

const breadcrumbLabels = {
  '/profile':               'Profile',
  '/profile/account':       'Account',
  '/profile/preferences':   'Preferences',
  '/profile/notifications': 'Notifications',
  '/profile/security':      'Security',
  '/dashboard':             'Dashboard',
  '/admin/users':           'Users',
  '/admin/orders':          'Orders',
}

export default function DashboardLayout() {
  const location = useLocation()
  const { toast, clearToast } = useSettings()

  const currentLabel = breadcrumbLabels[location.pathname] || 'Settings'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar />
      <main className="flex-1 overflow-auto">
        {/* Page header / breadcrumb */}
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white px-4 py-3 lg:px-8 lg:py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Settings</p>
              <h1 className="text-lg font-semibold text-gray-900">{currentLabel}</h1>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
      </main>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-red-600 text-white'
          }`}>
            {toast.type === 'success' ? (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            )}
            {toast.message}
            <button onClick={clearToast} className="ml-2 opacity-70 hover:opacity-100">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
