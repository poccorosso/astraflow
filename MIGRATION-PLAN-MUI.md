# MUI Migration Plan — Astraflow Settings Dashboard

## 1. Overview

Migrate the existing Tailwind CSS + custom component settings dashboard to **Material UI (MUI)** v5/v6. The app currently uses hand-rolled components (`Avatar`, `Badge`, `InputField`, `ToggleSwitch`, `ConfirmModal`) and Tailwind utility classes. MUI provides a battle-tested, accessible, themable component library that will reduce maintenance and improve consistency.

---

## 2. New File Structure

All new MUI-based files live under `src/` with a clear `mui/` prefix to coexist alongside the existing code during migration.

```
src/
├── mui/
│   ├── App.jsx                    # MUI-wrapped root (ThemeProvider + CssBaseline)
│   ├── main.jsx                   # New entry point (or swap in existing main.jsx)
│   │
│   ├── layout/
│   │   ├── DashboardLayout.jsx    # MUI: AppBar + Drawer + Outlet + Snackbar toast
│   │   └── DashboardSidebar.jsx   # MUI: Drawer, List, ListItemButton, Avatar
│   │
│   ├── pages/
│   │   ├── SettingsPage.jsx       # MUI: <Routes> shell (same logic, no visual changes)
│   │   └── tabs/
│   │       ├── ProfileTab.jsx
│   │       ├── AccountTab.jsx
│   │       ├── PreferencesTab.jsx
│   │       ├── NotificationsTab.jsx
│   │       └── SecurityTab.jsx
│   │       └── ProfileTab/
│   │           ├── AvatarUpload.jsx
│   │           ├── CoverImage.jsx
│   │           ├── ProfilePreviewCard.jsx
│   │           └── SocialLinks.jsx
│   │
│   ├── context/
│   │   └── SettingsContext.jsx    # Identical logic; replace Toast with MUI Snackbar dispatch
│   │
│   └── test/
│       ├── test-utils.jsx         # MUI-aware wrapper (ThemeProvider + MemoryRouter + SettingsProvider)
│       └── setup.js               # Vitest setup (optional, for cleanup)
│
├── components/                    # Existing — keep until fully migrated
├── pages/                         # Existing — keep until fully migrated
├── layout/                        # Existing — keep until fully migrated
├── context/                       # Existing — keep until fully migrated
└── test/                          # Existing — keep until fully migrated
```

### Rationale
- **Co-location**: All MUI-specific code lives under `src/mui/`, making it easy to toggle between old and new.
- **No file deletion**: Old files remain untouched; you can A/B test by changing the entry point.
- **Mirrored structure**: The MUI tree mirrors the existing tree so the mental model matches.

---

## 3. Dependencies to Install

```bash
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
```

| Package | Purpose |
|---------|---------|
| `@mui/material` | Core MUI components (Button, TextField, Switch, Drawer, etc.) |
| `@mui/icons-material` | Pre-built SVG icons (Person, Lock, Settings, Notifications, Security, etc.) |
| `@emotion/react` | CSS-in-JS engine required by MUI |
| `@emotion/styled` | Styled API for custom MUI styling |

No additional testing libraries needed — `@testing-library/react` is already installed.

---

## 4. MUI Theme Configuration

Create `src/mui/theme.js`:

```js
import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: { main: '#4f46e5' },    // indigo-600 (matches existing brand)
    secondary: { main: '#7c3aed' },  // violet-600
    success: { main: '#059669' },    // emerald-600
    error: { main: '#dc2626' },      // red-600
    background: { default: '#f9fafb' }, // gray-50
    surface: '#ffffff',
  },
  shape: { borderRadius: 12 },       // matches existing rounded-xl
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: { fontWeight: 600 },
    body2: { color: '#6b7280' },     // text-gray-500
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
  },
})

export default theme
```

---

## 5. Component Mapping: Existing → MUI

| Existing Component | MUI Replacement | Notes |
|---|---|---|
| `InputField` | `<TextField>` | `size="small"`, `variant="outlined"`, `fullWidth` |
| `ToggleSwitch` | `<Switch>` | `<FormControlLabel control={<Switch />} label="..." />` |
| `Badge` | `<Chip>` | `<Chip size="small" color="success" label="Verified" />` |
| `Avatar` (image + initials) | `<Avatar>` | `<Avatar src={...} />` or `<Avatar>{initials}</Avatar>` |
| `ConfirmModal` | `<Dialog>` + `DialogTitle` + `DialogContent` + `DialogActions` | Same pattern, use `requireTyping` via `TextField` |
| Card sections (`rounded-xl border...`) | `<Card>` / `<Paper>` | `elevation={0}` + `variant="outlined"` |
| Inline SVG icons | `@mui/icons-material` named exports | See table below |
| `NavLink` tabs | `<List>` + `<ListItemButton>` | Use `useLocation()` to compute `selected` |
| `DashboardLayout` header+breadcrumb | `<AppBar>` + `<Toolbar>` + `<Typography>` | Or `<Box>` with sticky, emulating existing layout |
| Toast notification | `<Snackbar>` + `<Alert>` | `autoHideDuration={3000}`, `anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}` |
| Collapse toggle | `<IconButton>` inside `<Drawer>` | `Drawer variant="permanent"` with open/close toggle |
| Nav item group (tabs) | `<List>` + `ListItemButton` with `selected` prop | MUI `ListItemIcon` for icons |
| Range slider (font size) | `<Slider>` | MUI Slider, `min={0} max={3} step={1}` |
| Native `<select>` | `<TextField select>` or `<Select>` | Use `MenuItem` children |
| `<table>` (notifs) | `<Table>` + `<TableHead>` + `<TableBody>` + `<Switch>` | MUI Table with Switch cells |

### Icon Mapping

| Existing SVG Icon | MUI Icon Import | Usage |
|---|---|---|
| UserIcon (profile) | `Person` | Profile tab link |
| KeyIcon (account) | `VpnKey` | Account tab link |
| SettingsIcon (preferences) | `Settings` | Preferences tab link |
| BellIcon (notifications) | `Notifications` | Notifications tab link |
| ShieldIcon (security) | `Security` | Security tab link |
| BarsIcon (hamburger) | `Menu` | Mobile hamburger |
| ChevronLeftIcon | `ChevronLeft` | Collapse sidebar |
| ChevronRightIcon | `ChevronRight` | Expand sidebar |
| Camera/Upload SVG | `PhotoCamera` | Avatar upload overlay |
| Trash/remove | `DeleteOutline` | Remove social link / session |
| Close toast | `Close` | Snackbar dismiss button |

---

## 6. Key Component MUI Implementations

### 6.1 `DashboardSidebar.jsx` (MUI)

Uses `<Drawer>` (permanent on desktop, temporary on mobile) with `<List>` and `<ListItemButton>`.

**Key decisions:**
- `variant="permanent"` on `lg:` breakpoint, `variant="temporary"` on mobile
- `selected` prop on `ListItemButton` derived from `useLocation().pathname`
- `ListItemIcon` wraps MUI icons
- Collapse button at bottom: hidden on mobile, `IconButton` with `ChevronLeft`/`ChevronRight`
- User card: `<Box>` with `<Avatar>` + `<Typography>` (hidden when collapsed)

### 6.2 `DashboardLayout.jsx` (MUI)

**Key decisions:**
- No `<AppBar>` (existing design uses a sticky header inside `main`, not a traditional top bar)
- Sticky header: `<Box>` with `position="sticky"`, `<Typography>` for breadcrumb
- Toast: `<Snackbar>` + `<Alert severity={toast.type}>` with `autoHideDuration={3000}`
- `<Outlet />` renders within a `<Box p={4}>` (padding matches existing `p-4 lg:p-8`)
- Receives `toast`/`clearToast` from context; passes them to `<Snackbar>`

### 6.3 `ProfileTab.jsx` (MUI)

- Layout grid: use MUI `<Grid container spacing={4}>` (or `<Box>` with CSS grid)
- Form cards: `<Card variant="outlined">` with `<CardContent>`
- Fields: `<TextField>` with `fullWidth`, `size="small"`, `label` prop
- Avatar upload: `<Avatar>` with `<Badge overlap="circular" badgeContent={<PhotoCamera />}>` + hidden file input
- Cover image: `<CardMedia>` or `<Box>` with gradient + hidden file input
- Save button: `<Button variant="contained" color="primary" disabled={!dirty}>`
- Unsaved indicator: `<Typography color="warning.main" variant="caption">`
- Preview card: `<Card>` with cover image area, avatar overlap, name, bio, social links

### 6.4 `AccountTab.jsx` (MUI)

- Email field: `<TextField type="email">` + `<Chip color="success" label="Verified" />`
- Password: `<TextField type="password">` + `<LinearProgress>` for strength bar
- Danger zone: `<Card>` with `sx={{ borderColor: 'error.main' }}`, `<Button color="error" variant="outlined">`
- Delete modal: `<Dialog>` + `requireTyping` via `<TextField>`

### 6.5 `PreferencesTab.jsx` (MUI)

- Dark mode: `<FormControlLabel control={<Switch />} label="Dark Mode">`
- Language: `<TextField select>` with `<MenuItem>` options
- Font size: `<Typography>` label + `<Slider>` with marks
- Reduced motion: `<FormControlLabel control={<Switch />}>`
- Timezone: `<TextField select>` with timezone `<MenuItem>`s

### 6.6 `NotificationsTab.jsx` (MUI)

- Replace native `<table>` with MUI `<Table>`, `<TableHead>`, `<TableBody>`, `<TableCell>`
- Each cell: `<Switch>` inside `<TableCell>`
- Column headers: "Event", "Email", "Push", "SMS" with "All"/"None" action links
- Summary bar: `<Box>` with `<Typography>` + `<LinearProgress>` variant="determinate"
- "Enable All"/"Disable All" buttons: `<Button size="small" variant="text">`

### 6.7 `SecurityTab.jsx` (MUI)

- 2FA section: `<FormControlLabel control={<Switch />}>` + conditional QR placeholder (`<Box>` with dashed border)
- Active Sessions: `<List>` + `<ListItem>` with `<ListItemAvatar>` + `<ListItemText>` + `<Chip>` for "Current"
- Revoke button: `<Button size="small" color="error">`
- API Keys: `<Typography>` + `<Button variant="outlined">`

---

## 7. Updated `SettingsContext.jsx` (MUI)

**Changes required:**
- The existing context logic stays **identical**: draft/saved split, localStorage, dirty tracking, section updaters
- **Toast change only**: Instead of a simple `{ message, type }` object that the layout renders as a div, keep the same shape but consume it via `<Snackbar>` + `<Alert>` in the layout
- No other architectural changes needed

**No changes to:**
- `updateProfile`, `updateAccount`, `updatePrefs`, `updateSecurity`, `updateNotifs`
- `saveAll`, `resetTab`, `isDirty`, `dirty`
- localStorage persistence (`deepMerge`, `loadFromStorage`, `saveToStorage`)

---

## 8. Routing Configuration

The routing stays **identical** to the current structure:

```
App.jsx (MUI)
 └─ ThemeProvider
     └─ CssBaseline
         └─ SettingsProvider
             └─ BrowserRouter / MemoryRouter
                 └─ Routes
                     └─ Route element={<DashboardLayout />}
                         ├─ index → Navigate to /settings/profile
                         └─ Route path="/settings/*" element={<SettingsPage />}
                             ├─ index → Navigate to "profile"
                             ├─ profile → ProfileTab
                             ├─ account → AccountTab
                             ├─ preferences → PreferencesTab
                             ├─ notifications → NotificationsTab
                             └─ security → SecurityTab
```

**Key points:**
- `DashboardLayout` uses `<Outlet />` from react-router-dom (unchanged)
- `SettingsPage` wraps `<Routes>` with `<Route>` entries (unchanged)
- The MUI sidebar derives the active tab from `useLocation().pathname`

---

## 9. Test Coverage Approach

### Strategy: Progressive migration, not rewrite

| Phase | What to Test | Test File Location |
|-------|-------------|-------------------|
| 1 | Each MUI component renders + responds to user events | `src/mui/components/*.test.jsx` (parallel to existing) |
| 2 | Layout renders sidebar + route outlet + toast | `src/mui/layout/DashboardLayout.test.jsx` |
| 3 | Each tab renders + updates context correctly | `src/mui/pages/tabs/*.test.jsx` (parallel to existing) |
| 4 | Integration: full settings flow (render → edit → save → persist) | `src/mui/test/integration.test.jsx` |
| 5 | A/B parity: same data in → same visual output (optional snapshot) | `src/mui/test/parity.test.jsx` |

### Updated `test-utils.jsx` (MUI)

```jsx
import { render as rtlRender } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import theme from '../theme'
import { SettingsProvider } from '../../context/SettingsContext'

export function renderWithProviders(ui, {
  route = '/settings/profile',
  renderOptions = {},
} = {}) {
  function Wrapper({ children }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </ThemeProvider>
      </MemoryRouter>
    )
  }
  return { ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }) }
}

export { rtlRender as render }
export * from '@testing-library/react'
```

### What each test suite covers

| Test Suite | Covers |
|-----------|--------|
| `DashboardSidebar.test.jsx` | Renders all 5 nav items; highlights active tab; collapse toggle works; user card shows profile data; mobile toggle shows/hides; Badge import removed |
| `DashboardLayout.test.jsx` | Breadcrumb reflects path; `<Outlet />` renders children; toast appears on `toast` context; toast dismisses on `clearToast` or after 3s |
| `ProfileTab.test.jsx` | All 3 sections render; fields update context on change; Save button disabled when not dirty; live preview reflects input; avatar upload triggers file dialog; cover upload triggers file dialog; social links add/remove/edit |
| `AccountTab.test.jsx` | Email field updates; password strength bar updates; danger zone renders; delete modal opens/closes/requires typing |
| `PreferencesTab.test.jsx` | Dark mode toggle updates; language select updates; font size slider updates; reduced motion toggle updates; timezone select updates |
| `NotificationsTab.test.jsx` | Table renders all events × channels; toggling a cell calls `updateNotifs`; "Enable All"/"Disable All" bulk actions; summary bar reflects enabled count |
| `SecurityTab.test.jsx` | 2FA toggle shows/hides QR placeholder; sessions list renders; "Current" badge on current session; API Keys section renders |
| Integration test | Full flow: render all tabs, edit fields, save, verify localStorage written, reload, verify data persists |

### Test coverage metrics target

| Metric | Target |
|--------|--------|
| Line coverage (new MUI code) | ≥ 90% |
| Branch coverage (conditional renders) | ≥ 85% |
| Component render tests | 100% of MUI components |
| User interaction tests | All form controls, all buttons, all dialogs |
| Context integration | All updaters called correctly on user action |

---

## 10. Implementation Order (Recommended)

| Step | Description | Est. Effort |
|------|-------------|-------------|
| 1 | Install MUI + Emotion deps | 5 min |
| 2 | Create `src/mui/theme.js` | 15 min |
| 3 | Create `src/mui/context/SettingsContext.jsx` (copy existing, add Snackbar dispatch) | 10 min |
| 4 | Build `src/mui/layout/DashboardSidebar.jsx` (Drawer + List + icons) | 2 hr |
| 5 | Build `src/mui/layout/DashboardLayout.jsx` (Outlet + Snackbar + sticky header) | 1 hr |
| 6 | Build `src/mui/pages/SettingsPage.jsx` (routes shell — copy existing) | 10 min |
| 7 | Build `src/mui/pages/tabs/ProfileTab/` (subcomponents first: AvatarUpload, CoverImage, SocialLinks, ProfilePreviewCard) | 3 hr |
| 8 | Build `src/mui/pages/tabs/ProfileTab.jsx` | 1 hr |
| 9 | Build `src/mui/pages/tabs/AccountTab.jsx` | 1.5 hr |
| 10 | Build `src/mui/pages/tabs/PreferencesTab.jsx` | 1 hr |
| 11 | Build `src/mui/pages/tabs/NotificationsTab.jsx` | 1.5 hr |
| 12 | Build `src/mui/pages/tabs/SecurityTab.jsx` | 1.5 hr |
| 13 | Create `src/mui/test/test-utils.jsx` | 30 min |
| 14 | Write component tests (parallel to each component) | 4 hr |
| 15 | Write integration test | 1 hr |
| 16 | Create `src/mui/App.jsx` and verify end-to-end | 30 min |
| **Total** | | **~18 hr** |

---

## 11. Potential Pitfalls & Mitigations

| Pitfall | Mitigation |
|---------|-----------|
| MUI `TextField` has different behavior than custom `InputField` | Audit all call sites; MUI's `onChange` returns a `SyntheticEvent`, not a raw value — use `e.target.value` consistently |
| MUI `<Drawer>` widths differ from existing `w-64` / `w-[72px]` | Set `PaperProps={{ sx: { width: collapsed ? 72 : 256 } }}` |
| MUI `<Avatar>` doesn't have built-in status dot | Add a custom `<Badge>` overlay (MUI `<Badge>` with `overlap="circular"` and `color="success"`) |
| MUI `<Table>` might add unwanted borders | Use `size="small"` and `sx` overrides to match existing table style |
| Emotion CSS-in-JS might conflict with Tailwind | They can coexist; Emotion classes are hashed, Tailwind is atomic — no conflict |
| Snackbar auto-hide timer vs existing 3s timer | MUI Snackbar `autoHideDuration={3000}` matches; call `clearToast` in `onClose` |
| React Router v6 `<Outlet>` context | Works identically inside MUI layout — no changes needed |
| Performance of `List` with 5 items | Negligible; no virtualization needed |

---

## 12. Visual Parity Checklist

After migration, verify each visual element:

- [ ] Sidebar width: 256px (expanded) / 72px (collapsed)
- [ ] Sidebar brand: "Astraflow" (expanded) / "A" (collapsed)
- [ ] User card: avatar + name + displayName (hidden when collapsed)
- [ ] Nav items: icon + label (label hidden when collapsed)
- [ ] Active nav item: indigo background/label
- [ ] Collapse toggle: at bottom, shows ChevronLeft/ChevronRight
- [ ] Mobile: hamburger + overlay + 100% width sidebar
- [ ] Sticky header: "Settings" sub-label + current page title
- [ ] Toast: bottom-right, green (success) / red (error), dismiss button
- [ ] Profile tab: 2/3 + 1/3 grid layout on desktop
- [ ] All cards: white background, 1px gray border, rounded-2xl
- [ ] Buttons: indigo-600 primary, hover state, disabled state
- [ ] Unsaved indicator: amber "Unsaved changes" text
- [ ] Toggle switches: indigo-600 when active, gray-200 when off
- [ ] Badges/chips: emerald-50 bg for success, indigo-50 for info, etc.
