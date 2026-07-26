import { Routes, Route, Navigate } from 'react-router-dom'
import NotificationsTab from './tabs/NotificationsTab'
import SecurityTab from './tabs/SecurityTab'

/**
 * SettingsPage — system-level settings only (notifications, security).
 * Profile, Account, and Preferences are now under /profile/* via ProfilePage.
 */
export default function SettingsPage() {
  return (
    <Routes>
      <Route index element={<Navigate to="notifications" replace />} />
      <Route path="notifications" element={<NotificationsTab />} />
      <Route path="security" element={<SecurityTab />} />
      <Route path="*" element={<Navigate to="notifications" replace />} />
    </Routes>
  )
}
