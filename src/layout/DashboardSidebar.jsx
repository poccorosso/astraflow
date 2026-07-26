import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Badge from '../components/Badge'
import { useSettings } from '../context/SettingsContext'

/** @returns {string} server base URL for resolving relative asset paths */
function getServerBaseUrl() {
  try {
    return import.meta.env?.VITE_SERVER_URL || ''
  } catch {
    return ''
  }
}

/* ---- Inline SVG Icons ---- */
function Icon({ children, className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const UserIcon = () => <Icon><path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></Icon>
const KeyIcon = () => <Icon><path d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" /></Icon>
const SettingsIcon = () => <Icon><path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><circle cx="12" cy="12" r="3" /></Icon>
const BellIcon = () => <Icon><path d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></Icon>
const ShieldIcon = () => <Icon><path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></Icon>
const ChartBarIcon = () => <Icon><path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></Icon>
const UsersIcon = () => <Icon><path d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></Icon>
const ShoppingBagIcon = () => <Icon><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></Icon>
const ChevronLeftIcon = () => <Icon><path d="M15.75 19.5L8.25 12l7.5-7.5" /></Icon>
const ChevronRightIcon = () => <Icon><path d="M8.25 4.5l7.5 7.5-7.5 7.5" /></Icon>
const BarsIcon = () => <Icon><path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></Icon>

const tabs = [
  { path: '/dashboard',               label: 'Dashboard',     icon: ChartBarIcon },
  { path: '/profile',                 label: 'Profile',       icon: UserIcon },
  { path: '/profile/account',         label: 'Account',       icon: KeyIcon },
  { path: '/profile/preferences',     label: 'Preferences',   icon: SettingsIcon },
  { path: '/profile/notifications',   label: 'Notifications', icon: BellIcon },
  { path: '/profile/security',        label: 'Security',      icon: ShieldIcon },
  /* Admin list pages */
  { path: '/admin/users',             label: 'Users',         icon: UsersIcon },
  { path: '/admin/orders',            label: 'Orders',        icon: ShoppingBagIcon },
]

/**
 * DashboardSidebar — rich sidebar with user card, collapse mode, and SVG icon navigation.
 *
 * @param {{ collapsed?: boolean, onToggleCollapse?: () => void }} props
 */
export default function DashboardSidebar({ collapsed: controlledCollapse, onToggleCollapse }) {
  const { profile } = useSettings()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)

  // Allow parent to control collapse externally, or use internal state
  const collapsed = controlledCollapse !== undefined ? controlledCollapse : desktopCollapsed
  const toggleCollapse = onToggleCollapse || (() => setDesktopCollapsed(prev => !prev))

  return (
    <>
      {/* ---- Mobile hamburger ---- */}
      <button
        className="fixed top-4 left-4 z-50 rounded-md bg-white p-2 shadow lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        <BarsIcon />
      </button>

      {/* ---- Mobile overlay ---- */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ---- Sidebar ---- */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-gray-200 bg-white transition-all duration-200
          lg:relative lg:translate-x-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          ${collapsed ? 'w-[72px]' : 'w-64'}`}
      >
        {/* Brand */}
        <div className={`flex items-center px-6 pt-6 pb-2 ${collapsed ? 'justify-center px-0' : ''}`}>
          {collapsed ? (
            <span className="text-xl font-bold tracking-tight text-indigo-600">A</span>
          ) : (
            <span className="text-xl font-bold tracking-tight text-gray-900">Astraflow</span>
          )}
        </div>

        {/* User card */}
        <div className={`mb-4 border-b border-gray-100 px-4 pb-4 ${collapsed ? 'px-2' : ''}`}>
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <Avatar
              src={profile.avatar}
              name={profile.name}
              size={collapsed ? 32 : 40}
              status="online"
              baseUrl={getServerBaseUrl()}
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">{profile.name}</p>
                <p className="truncate text-xs text-gray-500">{profile.displayName}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 px-3 flex-1">
          {tabs.map(({ path, label, icon: TabIcon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/profile'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
              title={collapsed ? label : undefined}
            >
              <TabIcon />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <div className="hidden lg:block border-t border-gray-100 p-3">
          <button
            onClick={toggleCollapse}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            {!collapsed && 'Collapse'}
          </button>
        </div>
      </aside>
    </>
  )
}
