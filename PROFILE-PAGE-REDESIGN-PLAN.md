# Profile Page Redesign — Implementation Plan

## 1. Overview

Introduce a new **`/profile`** route that serves as the primary user profile hub. It features a profile overview header (avatar, cover, name) at the top and three tabs beneath it: **Profile Info** (personal details, bio, social links), **Account** (email, password, danger zone), and **Preferences** (theme, display, regional). The existing `/settings/notifications` and `/settings/security` remain under the original settings page.

This plan reuses the existing Tailwind-based tab components (`ProfileTab`, `AccountTab`, `PreferencesTab`) and the `SettingsContext` without modification. The MUI migration is left as a future step.

---

## 2. Route Architecture

### Before (current)

```
/                        → redirect → /settings/profile
/settings/profile        → ProfileTab
/settings/account        → AccountTab
/settings/preferences    → PreferencesTab
/settings/notifications  → NotificationsTab
/settings/security       → SecurityTab
```

### After (new)

```
/                        → redirect → /profile
/profile                 → ProfilePage (new)
  /profile               → Profile Overview section (info, avatar, cover)
  /profile/account       → AccountTab (reused)
  /profile/preferences   → PreferencesTab (reused)
/settings/*              → SettingsPage (kept)
  /settings/notifications → NotificationsTab
  /settings/security      → SecurityTab
```

### Rationale

- The three "personal" tabs (profile info, account, preferences) belong together under a profile page.
- Notifications and Security are "system settings" that stay under `/settings`.
- No existing component is rewritten—only composed differently.
- The `SettingsContext` already supports all sections; no context changes needed.

---

## 3. Files to Create

### 3.1 `src/pages/ProfilePage.jsx` (NEW — entry component)

**Role**: Top-level page mounted at `/profile/*`. Renders a profile header (cover + avatar + name/displayName) at the top, then a tab bar and the matched child route (`ProfileOverview`, `AccountTab`, or `PreferencesTab`).

**Key changes / structure**:

```jsx
// Pseudocode
export default function ProfilePage() {
  const { profile } = useSettings()
  const location = useLocation()

  const tabs = [
    { path: '/profile',              label: 'Profile Info' },
    { path: '/profile/account',      label: 'Account' },
    { path: '/profile/preferences',  label: 'Preferences' },
  ]

  return (
    <div>
      {/* Profile header: cover image + overlapping avatar + name/bio */}
      <ProfileHeader profile={profile} />

      {/* Tab navigation bar */}
      <nav>
        {tabs.map(tab => (
          <NavLink key={tab.path} to={tab.path} ... />
        ))}
      </nav>

      {/* Tab content */}
      <Outlet />
    </div>
  )
}
```

**Sub-routes** (defined via `<Routes>` inside `ProfilePage` or at the `App.jsx` level — see §4):

| Path | Component |
|---|---|
| `/profile` (index) | `ProfileOverview` (new) |
| `/profile/account` | `AccountTab` (reused) |
| `/profile/preferences` | `PreferencesTab` (reused) |

---

### 3.2 `src/pages/ProfilePage/ProfileOverview.jsx` (NEW — default tab content)

**Role**: The default tab under `/profile`. Displays the user's profile information in a "view mode" that can be edited in-place (same fields as current `ProfileTab`: name, displayName, bio, avatar, cover, social links).

**Key changes**:

| Aspect | Detail |
|---|---|
| **Component type** | Stateful (local form state) |
| **Data source** | `useSettings()` → `profile` + `updateProfile` |
| **Sub-components** | Reuses `AvatarUpload`, `CoverImage`, `SocialLinks`, `InputField` from `src/components/` and `src/pages/tabs/ProfileTab/` |
| **Rendering** | Two-column grid (form left, preview right) — identical layout to current `ProfileTab` |
| **Save** | Calls `saveAll()` from context |

**Why a new component instead of reusing `ProfileTab`?**  
`ProfileTab.jsx` is the current settings-tab version; `ProfileOverview` will be the profile-page equivalent. They share sub-components but may diverge over time (e.g., the profile page could add a view toggle, share button, or activity feed). For now, `ProfileOverview` will be a near-copy of `ProfileTab`'s logic, adapted to the new page layout.

---

### 3.3 `src/pages/ProfilePage/ProfileHeader.jsx` (NEW — reusable header)

**Role**: Renders the cover image (or gradient fallback), avatar overlapping the cover, and the user's name, display name, and bio. Positioned at the top of the profile page, above the tab bar.

**Props**:

| Prop | Type | Description |
|---|---|---|
| `profile` | `object` | `{ name, displayName, bio, avatar, cover, social[] }` |

**Renders**:
- Cover image / gradient fallback (same gradient as `CoverImage.jsx`)
- Avatar circle overlapping the bottom of the cover (`-mt-12`)
- Name, `@displayName`, bio text
- Social link icons as small clickable links

---

### 3.4 `src/pages/ProfilePage/ProfileHeader.test.jsx` (NEW — unit tests)

| Test case | What it verifies |
|---|---|
| Renders cover image when `profile.cover` is provided | `<img>` with correct `src` |
| Renders gradient fallback when `profile.cover` is `null` | No `<img>`, gradient div present |
| Renders avatar image when `profile.avatar` is provided | `<img>` with correct `src` |
| Renders initials when `profile.avatar` is `null` | Initials text rendered |
| Displays `profile.name` and `profile.displayName` | Heading + @handle text content |
| Displays `profile.bio` | Bio text |
| Renders social link icons for each entry in `profile.social` | One icon per link |

---

### 3.5 `src/pages/ProfilePage/ProfileOverview.test.jsx` (NEW — integration tests)

| Test case | What it verifies |
|---|---|
| Renders all form sections | "Profile Photo", "Basic Info", "Social Links" headings |
| Avatar upload sub-component renders | AvatarUpload present |
| Cover image sub-component renders | CoverImage present |
| Input fields populated from context | `profile.name`, `profile.displayName`, `profile.bio` values |
| SocialLinks receives links from context | SocialLinks rendered with correct links |
| Save button disabled when not dirty | Button has `disabled` attribute |
| Save button enabled when field edited | Edit name → Save button enabled |
| "Unsaved changes" indicator shown when dirty | Amber text visible |
| ProfilePreviewCard receives merged props | Preview card rendered with correct data |

---

### 3.6 `src/pages/ProfilePage.test.jsx` (NEW — page-level integration tests)

| Test case | What it verifies |
|---|---|
| Renders ProfilePage with profile header | ProfileHeader component rendered |
| Renders tab navigation bar | Three tab links visible |
| Default tab shows ProfileOverview | ProfileOverview content visible |
| Switching tab updates content | Click "Account" → AccountTab content visible |
| Tab bar highlights active tab | Active tab has active styling class |
| Navigating to `/profile/account` renders AccountTab | Account form visible |

---

## 4. Files to Modify

### 4.1 `src/App.jsx`

**What changes**:

```jsx
// BEFORE
<Routes>
  <Route element={<DashboardLayout />}>
    <Route path="/" element={<Navigate to="/settings/profile" replace />} />
    <Route path="/settings/*" element={<SettingsPage />} />
  </Route>
</Routes>

// AFTER
import ProfilePage from './pages/ProfilePage'

<Routes>
  <Route element={<DashboardLayout />}>
    {/* Root redirect → profile */}
    <Route path="/" element={<Navigate to="/profile" replace />} />

    {/* New profile page with nested tabs */}
    <Route path="/profile" element={<ProfilePage />}>
      <Route index element={<ProfileOverview />} />
      <Route path="account" element={<AccountTab />} />
      <Route path="preferences" element={<PreferencesTab />} />
    </Route>

    {/* Settings page kept for notifications + security */}
    <Route path="/settings/*" element={<SettingsPage />} />
  </Route>
</Routes>
```

**Imports to add**: `ProfilePage`, `ProfileOverview`, `AccountTab`, `PreferencesTab`  
**Imports to keep**: `SettingsPage`, `SettingsProvider`, `DashboardLayout`

---

### 4.2 `src/layout/DashboardSidebar.jsx` (Tailwind version)

**What changes**: Update the `tabs` array to include a "Profile" link at the top and re-label the "Settings" group.

```jsx
// BEFORE
const tabs = [
  { path: '/settings/profile',       label: 'Profile',       icon: UserIcon },
  { path: '/settings/account',       label: 'Account',       icon: KeyIcon },
  { path: '/settings/preferences',   label: 'Preferences',   icon: SettingsIcon },
  { path: '/settings/notifications', label: 'Notifications', icon: BellIcon },
  { path: '/settings/security',      label: 'Security',      icon: ShieldIcon },
]

// AFTER — add a visual divider / section labels
const primaryTabs = [
  { path: '/profile',              label: 'Profile',       icon: UserIcon },
  { path: '/profile/account',      label: 'Account',       icon: KeyIcon },
  { path: '/profile/preferences',  label: 'Preferences',   icon: SettingsIcon },
]

const secondaryTabs = [
  { path: '/settings/notifications', label: 'Notifications', icon: BellIcon },
  { path: '/settings/security',      label: 'Security',      icon: ShieldIcon },
]
```

**Render change**: Add a "Profile" section label above `primaryTabs` and a "Settings" section label above `secondaryTabs` (only when not collapsed).

**Collapse behavior**: All existing logic (icons-only when collapsed) works unchanged.

---

### 4.3 `src/layout/DashboardLayout.jsx` (Tailwind version)

**What changes**: Expand the `breadcrumbLabels` object to cover new `/profile/*` paths.

```jsx
// BEFORE
const breadcrumbLabels = {
  '/settings/profile':       'Profile',
  '/settings/account':       'Account',
  '/settings/preferences':   'Preferences',
  '/settings/notifications': 'Notifications',
  '/settings/security':      'Security',
}

// AFTER
const breadcrumbLabels = {
  '/profile':              'Profile',
  '/profile/account':      'Account',
  '/profile/preferences':  'Preferences',
  '/settings/notifications': 'Notifications',
  '/settings/security':      'Security',
}
```

Also update the breadcrumb header text conditionally:
- When path starts with `/profile` → display "Profile" as the section label
- Otherwise → display "Settings"

---

### 4.4 `src/mui/layout/DashboardSidebar.jsx` (MUI version — parallel)

Apply the same sidebar changes as §4.2 to the MUI variant, so both versions stay in sync.

**What changes**: Split `tabs` into `primaryTabs` and `secondaryTabs`, add section labels.

---

### 4.5 `src/mui/layout/DashboardLayout.jsx` (MUI version — parallel)

Apply the same breadcrumb changes as §4.3 to the MUI variant.

---

### 4.6 `src/pages/SettingsPage.jsx` (minor)

**What changes**: Remove the `profile`, `account`, and `preferences` routes (they now live under `/profile`). Keep only `notifications` and `security`.

```jsx
// BEFORE
<Routes>
  <Route index element={<Navigate to="profile" replace />} />
  <Route path="profile"       element={<ProfileTab />} />
  <Route path="account"       element={<AccountTab />} />
  <Route path="preferences"   element={<PreferencesTab />} />
  <Route path="notifications" element={<NotificationsTab />} />
  <Route path="security"      element={<SecurityTab />} />
  <Route path="*"             element={<Navigate to="profile" replace />} />
</Routes>

// AFTER
<Routes>
  <Route index element={<Navigate to="notifications" replace />} />
  <Route path="notifications" element={<NotificationsTab />} />
  <Route path="security"      element={<SecurityTab />} />
  <Route path="*"             element={<Navigate to="notifications" replace />} />
</Routes>
```

**Imports to remove**: `ProfileTab`, `AccountTab`, `PreferencesTab`

---

### 4.7 `src/test/test-utils.jsx` (minor enhancement)

**What changes**: Add `route` helper constants and export a `renderWithProviders` variant that pre-populates localStorage with test data.

```jsx
// Add after existing exports
export const PROFILE_ROUTE = '/profile'
export const SETTINGS_ROUTE = '/settings/notifications'
```

*(This is optional — existing tests still pass without it.)*

---

## 5. Files to Delete

None. Existing tab components (`ProfileTab`, `AccountTab`, `PreferencesTab`) remain in the codebase but are no longer referenced from `App.jsx` or `SettingsPage.jsx`. They stay in `src/pages/tabs/` until the refactor is stable, then can be cleaned up in a follow-up.

---

## 6. Test Files Summary

| File | Status | Tests |
|---|---|---|
| `src/pages/ProfilePage.test.jsx` | **NEW** | Page-level: renders header, tabs, routing |
| `src/pages/ProfilePage/ProfileHeader.test.jsx` | **NEW** | Unit: cover, avatar, name, bio, social icons |
| `src/pages/ProfilePage/ProfileOverview.test.jsx` | **NEW** | Integration: form rendering, save, dirty state |
| `src/pages/tabs/ProfileTab.test.jsx` | **NEW** (optional) | Unit/integration for the existing ProfileTab |
| `src/pages/tabs/AccountTab.test.jsx` | **EXISTING** | No changes needed — still passes |
| `src/context/SettingsContext.test.jsx` | **EXISTING** | No changes needed |
| `src/components/*.test.jsx` | **EXISTING** | No changes needed |

---

## 7. Migration / Staging Strategy

1. **Create `ProfileHeader.jsx`** + its test — safe standalone addition.
2. **Create `ProfileOverview.jsx`** + its test — reuses existing sub-components.
3. **Create `ProfilePage.jsx`** + its page-level test.
4. **Update `App.jsx`** routing — both old and new routes coexist temporarily.
5. **Update `DashboardSidebar.jsx`** (both versions) — sidebar now shows Profile section.
6. **Update `DashboardLayout.jsx`** (both versions) — breadcrumbs for new paths.
7. **Update `SettingsPage.jsx`** — remove migrated three tabs.
8. **Verify** — all existing tests pass; new tests pass; manual navigation works.

---

## 8. Risk Assessment

| Risk | Mitigation |
|---|---|
| Existing tests break from route changes | `test-utils.jsx` uses `MemoryRouter`; existing tests specify their own routes. The new routes do not remove `/settings/*` — they add `/profile/*`. No existing test should break. |
| `ProfileTab` becomes dead code | Keep it in `src/pages/tabs/` for the first release. Delete in a follow-up once `ProfileOverview` is stable. |
| MUI and Tailwind sidebar diverge | Apply the same structural change to both files in the same PR. |
| Confusion between `ProfileTab` and `ProfileOverview` | Clearly documented naming: `ProfileTab` = old settings-tab component; `ProfileOverview` = new profile-page default tab. Eventually `ProfileTab` is deleted. |

---

## 9. Component Dependency Graph (After Changes)

```
App.jsx
  └─ SettingsProvider
      ├─ DashboardLayout
      │   ├─ DashboardSidebar (new: Profile section + Settings section)
      │   ├─ Breadcrumb (new: /profile/* labels)
      │   └─ Outlet
      │       ├─ ProfilePage (NEW)
      │       │   ├─ ProfileHeader (NEW)
      │       │   ├─ TabNav (inline)
      │       │   └─ Outlet
      │       │       ├─ ProfileOverview (NEW) — uses AvatarUpload, CoverImage,
      │       │       │                           SocialLinks, ProfilePreviewCard
      │       │       ├─ AccountTab (reused)
      │       │       └─ PreferencesTab (reused)
      │       └─ SettingsPage (trimmed)
      │           ├─ NotificationsTab (kept)
      │           └─ SecurityTab (kept)
      └─ Toast (unchanged)
```

No changes to `SettingsContext`, `Avatar`, `Badge`, `ToggleSwitch`, `InputField`, `ConfirmModal`, or any `ProfileTab/` sub-components.
