import { Outlet, NavLink } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import ProfileHeader from './ProfilePage/ProfileHeader'

const tabs = [
  { path: '/profile',               label: 'Profile' },
  { path: '/profile/account',       label: 'Account' },
  { path: '/profile/preferences',   label: 'Preferences' },
  { path: '/profile/notifications', label: 'Notifications' },
  { path: '/profile/security',      label: 'Security' },
]

/**
 * ProfilePage — user profile hub with header + tab navigation + nested route content.
 * Mounted inside DashboardLayout at /profile/*.
 * All tabs share SettingsContext for draft-state management.
 */
export default function ProfilePage() {
  const { profile } = useSettings()

  return (
    <div className="space-y-6">
      {/* Profile header (cover, avatar, name, bio, social icons) */}
      <ProfileHeader profile={profile} />

      {/* Tab navigation bar */}
      <nav className="flex border-b border-gray-200">
        {tabs.map(({ path, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/profile'}
            className={({ isActive }) =>
              `px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Tab content rendered by nested route */}
      <Outlet />
    </div>
  )
}
