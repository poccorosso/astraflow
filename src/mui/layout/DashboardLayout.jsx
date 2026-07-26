import { Outlet, useLocation } from 'react-router-dom'
import { Box, Typography, Snackbar, Alert, IconButton } from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'
import DashboardSidebar from './DashboardSidebar'
import { useSettings } from '../../context/SettingsContext'

const breadcrumbLabels = {
  '/settings/profile':       'Profile',
  '/settings/account':       'Account',
  '/settings/preferences':   'Preferences',
  '/settings/notifications': 'Notifications',
  '/settings/security':      'Security',
}

export default function DashboardLayout() {
  const location = useLocation()
  const { toast, clearToast } = useSettings()

  const currentLabel = breadcrumbLabels[location.pathname] || 'Settings'

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <DashboardSidebar />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Breadcrumb header */}
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            px: { xs: 2, lg: 4 },
            py: { xs: 1.5, lg: 2 },
          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Settings
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {currentLabel}
          </Typography>
        </Box>

        {/* Page content */}
        <Box sx={{ p: { xs: 2, lg: 4 }, flex: 1 }}>
          <Outlet />
        </Box>
      </Box>

      {/* Toast / Snackbar */}
      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={clearToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {toast ? (
          <Alert
            onClose={clearToast}
            severity={toast.type === 'success' ? 'success' : 'error'}
            variant="filled"
            sx={{ width: '100%', boxShadow: 4 }}
            action={
              <IconButton size="small" color="inherit" onClick={clearToast}>
                <CloseIcon fontSize="small" />
              </IconButton>
            }
          >
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  )
}
