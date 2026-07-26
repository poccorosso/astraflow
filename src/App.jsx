import { Routes, Route, Navigate } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import DashboardLayout from './layout/DashboardLayout'
import ProfilePage from './pages/ProfilePage'
import ProfileOverview from './pages/ProfilePage/ProfileOverview'
import AccountTab from './pages/tabs/AccountTab'
import PreferencesTab from './pages/tabs/PreferencesTab'
import NotificationsTab from './pages/tabs/NotificationsTab'
import SecurityTab from './pages/tabs/SecurityTab'
import DashboardPage from './pages/DashboardPage'
import UsersPage from './pages/admin/UsersPage'
import OrdersPage from './pages/admin/OrdersPage'
import NotFoundPage from './pages/NotFoundPage'
import ServerErrorPage from './pages/ServerErrorPage'

export default function App() {
  return (
    <SettingsProvider>
      <Routes>
        <Route element={<DashboardLayout />}>
          {/* Root redirect → profile */}
          <Route path="/" element={<Navigate to="/profile" replace />} />

          {/* Profile page with all nested tabs */}
          <Route path="/profile" element={<ProfilePage />}>
            <Route index element={<ProfileOverview />} />
            <Route path="account" element={<AccountTab />} />
            <Route path="preferences" element={<PreferencesTab />} />
            <Route path="notifications" element={<NotificationsTab />} />
            <Route path="security" element={<SecurityTab />} />
            <Route path="*" element={<Navigate to="/profile" replace />} />
          </Route>

          {/* Dashboard statistics */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Admin list pages */}
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/orders" element={<OrdersPage />} />

          {/* Legacy /settings/* redirect → /profile */}
          <Route path="/settings/*" element={<Navigate to="/profile" replace />} />
        </Route>

        {/* Full-screen error pages (outside dashboard layout) */}
        <Route path="/500" element={<ServerErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </SettingsProvider>
  )
}
