import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: { main: '#4f46e5' },    // indigo-600
    secondary: { main: '#7c3aed' },  // violet-600
    success: { main: '#059669' },    // emerald-600
    error: { main: '#dc2626' },      // red-600
    warning: { main: '#d97706' },    // amber-600
    info: { main: '#4f46e5' },
    background: { default: '#f9fafb' }, // gray-50
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: { fontWeight: 600 },
    body2: { color: '#6b7280' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 500 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: '1px solid #e5e7eb', boxShadow: 'none' },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', variant: 'outlined', fullWidth: true },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 500 },
      },
    },
  },
})

export default theme
