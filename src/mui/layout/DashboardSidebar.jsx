import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar as MuiAvatar,
  Box,
  Typography,
  IconButton,
} from '@mui/material'
import {
  Person,
  VpnKey,
  Settings,
  Notifications,
  Security,
  Menu as MenuIcon,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material'
import { useSettings } from '../../context/SettingsContext'

const DRAWER_WIDTH = 256
const DRAWER_COLLAPSED_WIDTH = 72

const tabs = [
  { path: '/settings/profile',       label: 'Profile',       icon: Person },
  { path: '/settings/account',       label: 'Account',       icon: VpnKey },
  { path: '/settings/preferences',   label: 'Preferences',   icon: Settings },
  { path: '/settings/notifications', label: 'Notifications', icon: Notifications },
  { path: '/settings/security',      label: 'Security',      icon: Security },
]

export default function DashboardSidebar() {
  const { profile } = useSettings()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const currentWidth = collapsed ? DRAWER_COLLAPSED_WIDTH : DRAWER_WIDTH

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          px: collapsed ? 0 : 3,
          pt: 3,
          pb: 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, color: collapsed ? 'primary.main' : 'text.primary' }}
        >
          {collapsed ? 'A' : 'Astraflow'}
        </Typography>
      </Box>

      {/* User card */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: collapsed ? 0 : 1.5,
          justifyContent: collapsed ? 'center' : 'flex-start',
          px: collapsed ? 1 : 2,
          pb: 2,
          mb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <MuiAvatar
          src={profile.avatar || undefined}
          sx={{ width: collapsed ? 32 : 40, height: collapsed ? 32 : 40, flexShrink: 0 }}
        >
          {!profile.avatar
            ? profile.name
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)
            : undefined}
        </MuiAvatar>
        {!collapsed && (
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }} noWrap>
              {profile.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {profile.displayName}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Navigation */}
      <List sx={{ flex: 1, px: collapsed ? 0.5 : 1 }}>
        {tabs.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path
          return (
            <ListItemButton
              key={path}
              component={NavLink}
              to={path}
              selected={isActive}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: 2,
                mb: 0.25,
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1 : 2,
                minHeight: 42,
                '&.Mui-selected': {
                  bgcolor: 'primary.lighter',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'primary.lighter' },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 40,
                  justifyContent: 'center',
                  color: isActive ? 'primary.main' : 'text.secondary',
                }}
              >
                <Icon fontSize="small" />
              </ListItemIcon>
              {!collapsed && <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />}
            </ListItemButton>
          )
        })}
      </List>

      {/* Collapse toggle (desktop) */}
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' },
          borderTop: '1px solid',
          borderColor: 'divider',
          p: 1,
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
      >
        <IconButton
          onClick={() => setCollapsed((prev) => !prev)}
          size="small"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
        </IconButton>
      </Box>
    </Box>
  )

  return (
    <>
      {/* Mobile hamburger */}
      <IconButton
        onClick={() => setMobileOpen(true)}
        sx={{
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 1300,
          display: { lg: 'none' },
          bgcolor: 'background.paper',
          boxShadow: 1,
          '&:hover': { bgcolor: 'grey.100' },
        }}
      >
        <MenuIcon />
      </IconButton>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: currentWidth,
          flexShrink: 0,
          transition: 'width 0.2s',
          '& .MuiDrawer-paper': {
            width: currentWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: 'width 0.2s',
            overflowX: 'hidden',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  )
}
