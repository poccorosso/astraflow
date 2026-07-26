# User Profile Page Redesign — Implementation Plan

## 1. Goals

- Elevate the settings/profile area into a **full-fledged dashboard** with a richer sidebar.
- Redesign the **Profile tab** with avatar upload, cover image, social links, and a live preview card.
- Keep the existing tab structure (Account, Preferences, Notifications, Security) but improve UI fidelity.
- Enhance **SettingsContext** to support **dirty-state tracking**, **per-tab local drafts**, and **optional localStorage persistence**.

---

## 2. File Inventory — What to Create / Modify

| Action | File | Why |
|--------|------|-----|
| **CREATE** | `src/layout/DashboardSidebar.jsx` | Replace `Sidebar.jsx` with a richer sidebar that includes user card, collapsed mode, and badge counts |
| **MODIFY** | `src/layout/DashboardLayout.jsx` | Swap `Sidebar` → `DashboardSidebar`; add page-header breadcrumb above `<Outlet>` |
| **DELETE** | `src/layout/Sidebar.jsx` | No longer needed |
| **MODIFY** | `src/context/SettingsContext.jsx` | Add `dirty` map, `setDirty`, `saveAll`, `persistToStorage`, `resetTab` |
| **CREATE** | `src/pages/tabs/ProfileTab/ProfileTab.jsx` | Split into sub-components for maintainability |
| **CREATE** | `src/pages/tabs/ProfileTab/AvatarUpload.jsx` | Avatar crop/preview widget |
| **CREATE** | `src/pages/tabs/ProfileTab/CoverImage.jsx` | Cover image upload with overlay |
| **CREATE** | `src/pages/tabs/ProfileTab/SocialLinks.jsx` | Dynamic list of social links (Github, Twitter, LinkedIn) |
| **CREATE** | `src/pages/tabs/ProfileTab/ProfilePreviewCard.jsx` | Live preview of how profile looks to others |
| **MODIFY** | `src/pages/tabs/AccountTab.jsx` | Add email verification badge, password strength meter |
| **MODIFY** | `src/pages/tabs/PreferencesTab.jsx` | Add font-size slider, reduced-motion toggle |
| **MODIFY** | `src/pages/tabs/NotificationsTab.jsx` | Add "Select All / Clear All" per channel |
| **MODIFY** | `src/pages/tabs/SecurityTab.jsx` | Add 2FA QR-code placeholder, last-login metadata |
| **MODIFY** | `src/pages/SettingsPage.jsx` | Add tab-level breadcrumb, sticky tab bar below page header |
| **MODIFY** | `src/App.jsx` | Add a new broader dashboard wrapper route structure |
| **CREATE** | `src/components/Avatar.jsx` | Reusable circular avatar with fallback initials |
| **CREATE** | `src/components/Badge.jsx` | Status badge (verified, warning, success, etc.) |
| **CREATE** | `src/components/ConfirmModal.jsx` | Reusable confirmation dialog for destructive actions |
| **CREATE** | `src/hooks/useLocalDraft.js` | Hook to manage local draft + dirty state per tab |

---

## 3. Component Hierarchy (After Redesign)

```
App
 └── SettingsProvider                    ← context with dirty-tracking, persist
      └── Routes
           └── DashboardLayout           ← layout route (sidebar + header + <Outlet/>)
                ├── DashboardSidebar     ← redesigned sidebar
                │    ├── Avatar          ← user avatar + initials fallback
                │    ├── user card       ← name, email, role badge
                │    └── NavLink[]       ← tabs (Profile, Account, …)
                │         └── Badge      ← (optional: notification count on Security tab)
                └── Outlet
                     └── SettingsPage    ← sticky tab bar + nested <Routes/>
                          ├── ProfileTab
                          │    ├── AvatarUpload
                          │    ├── CoverImage
                          │    ├── InputField[] (name, displayName, bio)
                          │    ├── SocialLinks
                          │    └── ProfilePreviewCard
                          ├── AccountTab
                          │    ├── InputField (email) + Badge (verified)
                          │    ├── InputField (password) + strength meter
                          │    └── ConfirmModal (delete account)
                          ├── PreferencesTab
                          │    ├── ToggleSwitch (darkMode)
                          │    ├── select (language)
                          │    ├── select (timezone)
                          │    ├── range input (fontSize)
                          │    └── ToggleSwitch (reducedMotion)
                          ├── NotificationsTab
                          │    ├── "Select All" / "Clear All" buttons
                          │    └── table[event × channel] of ToggleSwitch
                          └── SecurityTab
                               ├── ToggleSwitch (twoFactor) + QR placeholder
                               ├── session list + Badge (current session)
                               └── API keys section
```

---

## 4. Dashboard Sidebar Redesign (`DashboardSidebar.jsx`)

### Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `collapsed` | boolean | `false` | Collapse to icon-only mode |
| `onToggleCollapse` | function | – | Callback when user toggles collapse |
| `userBadge` | string\|null | `null` | Optional badge text (e.g. "3 new") on Security tab |

### Internal State
| State | Type | Description |
|-------|------|-------------|
| `mobileOpen` | boolean | Mobile hamburger open state |
| `collapsed` | boolean | Desktop collapsed state |

### Tabs data (augmented)
```js
const tabs = [
  { path: '/settings/profile',       label: 'Profile',       icon: UserIcon },
  { path: '/settings/account',       label: 'Account',       icon: KeyIcon },
  { path: '/settings/preferences',   label: 'Preferences',   icon: SettingsIcon },
  { path: '/settings/notifications', label: 'Notifications', icon: BellIcon },
  { path: '/settings/security',      label: 'Security',      icon: ShieldIcon },
]
```
- Icons switch to SVG components (Heroicons or Lucide) instead of emoji.
- On mobile: overlay + slide-out (same pattern as current `Sidebar.jsx`).
- On desktop: collapsible via a chevron button at the bottom.
- When collapsed: only icons visible; tooltip on hover.

---

## 5. SettingsContext Enhancements

### New context values

| Key | Type | Description |
|-----|------|-------------|
| `dirty` | `Set<string>` | Tracks which sections have unsaved changes |
| `isDirty(section)` | function | Returns `true` if section has changes |
| `setDirty(section, bool)` | function | Mark/unmark section as dirty |
| `saveAll()` | function | Persist all dirty sections to localStorage, reset dirty |
| `resetTab(section)` | function | Revert section to saved version |
| `loading` | boolean | Simulated async load (for future API integration) |
| `lastSaved` | string\|null | ISO timestamp of last save |

### Internal logic
```js
const [saved, setSaved] = useState(defaults)   // persisted baseline
const [draft, setDraft] = useState(defaults)    // working copy
const [dirty, setDirty] = useState(new Set())
```

- `updateProfile(v)` → merges into `draft.profile` and adds `'profile'` to dirty set.
- `saveAll()` → copies draft → saved, writes to localStorage, clears dirty.
- `resetTab('profile')` → copies saved.profile → draft.profile, removes from dirty.
- On mount: hydrate saved + draft from localStorage key `'astraflow-settings'`.

---

## 6. Profile Tab Redesign (`ProfileTab/`)

### Sub-components

#### `ProfileTab.jsx` (container)
- Reads `profile` and `updateProfile` from context.
- Manages local state for `avatarFile`, `coverFile`, social links array.
- On mount: initializes social links from `profile.social` (new key in context defaults).
- Calls `saveAll()` via "Save Changes" button.

#### `AvatarUpload.jsx`
| Prop | Type | Description |
|------|------|-------------|
| `src` | string | Current avatar URL (or null) |
| `name` | string | User's name (for initials fallback) |
| `onChange` | function(file) | Called when new image selected |
| `size` | number | Avatar diameter in px (default: 96) |

- Uses a hidden `<input type="file" accept="image/*">`.
- Shows preview as `<img>` or `<Avatar initials>` fallback.
- Hover overlay: "Change photo" text.

#### `CoverImage.jsx`
| Prop | Type | Description |
|------|------|-------------|
| `src` | string | Current cover URL (or null) |
| `onChange` | function(file) | Called when new image selected |

- 4:1 aspect ratio container.
- Gradient fallback when no image.
- Edit button overlay in bottom-right corner.

#### `SocialLinks.jsx`
| Prop | Type | Description |
|------|------|-------------|
| `links` | array | `[{ platform, url }]` |
| `onChange` | function(links) | Called on any add/edit/remove |

- Dropdown to add new platform (GitHub, Twitter, LinkedIn, Website).
- Each row: platform icon + input field + remove button.
- Max 5 links.

#### `ProfilePreviewCard.jsx`
| Prop | Type | Description |
|------|------|-------------|
| `profile` | object | Current draft profile |
| `links` | array | Current social links |

- Renders a mock "public profile card" that reflects live edits.
- Shows avatar, name, displayName, bio, social link icons.

---

## 7. Tab-Level Improvements (Other Tabs)

### AccountTab
- Add email verification **Badge** ("Verified ✓" in green, "Not verified" in yellow).
- Add password **strength meter** (visual bar: weak / medium / strong).
- Wrap "Delete Account" in **ConfirmModal** with a text-input confirmation step.

### PreferencesTab
- Add **font size** slider (range input: `sm` / `base` / `lg` / `xl`).
- Add **reduced motion** ToggleSwitch.
- Group into logical sections: "Theme", "Display", "Regional".

### NotificationsTab
- Add "Select All" and "Clear All" buttons per channel column header.
- Add a summary row: "x of y enabled" at the bottom.
- Tooltip on hover for each toggle explaining the action.

### SecurityTab
- Show **QR code placeholder** (gray box saying "Scan with authenticator app") when 2FA is enabled.
- Add **last login** metadata (IP, device, timestamp) per session.
- Mark current session with a **Badge** ("Current device").

---

## 8. State Management Changes — Data Flow

```
User types in field
  → Tab component calls updateProfile({ field: value })
    → SettingsContext merges into draft state
    → Adds 'profile' to dirty Set
    → Re-render: field shows new value, save button activates

User clicks "Save Changes"
  → Tab calls saveAll()
    → SettingsContext: copy draft → saved
    → Write to localStorage
    → Clear dirty Set
    → Show toast/notification "Saved successfully"

User clicks tab away with dirty state
  → UI shows a confirmation: "You have unsaved changes. Discard?"
  → Yes → resetTab('profile')
  → No → stay on current tab
```

---

## 9. Router / Layout Changes

### App.jsx — Updated Route Structure
```jsx
<SettingsProvider>
  <Routes>
    <Route element={<DashboardLayout />}>
      <Route path="/" element={<Navigate to="/settings/profile" replace />} />
      <Route path="/settings/*" element={<SettingsPage />} />
      {/* Future: <Route path="/dashboard" element={<DashboardHome />} /> */}
    </Route>
  </Routes>
</SettingsProvider>
```
- The layout route approach stays; this allows future dashboard pages to share the same sidebar.

### SettingsPage — Sticky Tab Bar
- At the top of the page (above the `Routes`), render a secondary **horizontal tab bar** that mirrors the sidebar links.
- This gives users a visual anchor even when the sidebar is collapsed on desktop.
- Use `NavLink` for active styling.
- Sticky positioning below the page header.

---

## 10. New Shared Components

### `Avatar.jsx`
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `src` | string\|null | null | Image URL |
| `name` | string | required | User's full name (for initials) |
| `size` | number | 40 | Diameter in px |
| `className` | string | "" | Additional classes |
| `status` | "online"\|"offline"\|null | null | Shows a dot indicator |

- If `src` is null, renders colored circle with initials derived from `name`.
- Supports Tailwind size classes via utility mapping.

### `Badge.jsx`
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | "success"\|"warning"\|"error"\|"info" | "info" | Color variant |
| `children` | ReactNode | required | Content |

### `ConfirmModal.jsx`
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | boolean | false | Show/hide |
| `title` | string | "Are you sure?" | Modal title |
| `message` | string | "" | Body text |
| `confirmText` | string | "Confirm" | Confirm button label |
| `danger` | boolean | false | Red confirm button |
| `onConfirm` | function | required | Confirm callback |
| `onCancel` | function | required | Cancel callback |

---

## 11. Implementation Order (Dependency Graph)

```
Phase 1 — Foundation (no visual changes)
  Step 1:  Create src/hooks/useLocalDraft.js
  Step 2:  Enhance SettingsContext (dirty tracking, persist, reset)
  Step 3:  Create Avatar, Badge, ConfirmModal components

Phase 2 — Sidebar & Layout
  Step 4:  Create DashboardSidebar.jsx (with collapse + SVG icons)
  Step 5:  Modify DashboardLayout.jsx (breadcrumb, swap sidebar)
  Step 6:  Delete old Sidebar.jsx

Phase 3 — Profile Tab Redesign
  Step 7:  Create ProfileTab/ sub-components (AvatarUpload, CoverImage, SocialLinks, ProfilePreviewCard)
  Step 8:  Rewrite ProfileTab.jsx to compose new sub-components
  Step 9:  Update SettingsContext defaults to include avatar/cover/social fields

Phase 4 — Other Tabs Polish
  Step 10: Enhance AccountTab (verification, password meter, confirm modal)
  Step 11: Enhance PreferencesTab (font size, reduced motion)
  Step 12: Enhance NotificationsTab (select all/clear all)
  Step 13: Enhance SecurityTab (2FA QR, last login, current session badge)

Phase 5 — Navigation Polish
  Step 14: Add sticky tab bar to SettingsPage
  Step 15: Add dirty-state "unsaved" warning on tab navigation
  Step 16: Add save-success toast notification
```

---

## 12. Context Defaults — New Shape

```js
profile: {
  name: 'Alex Astra',
  displayName: 'alexa',
  bio: 'Building Astraflow.',
  avatar: null,                // NEW — URL string or null
  cover: null,                 // NEW — URL string or null
  social: [                    // NEW — array of { platform, url }
    // { platform: 'github', url: 'https://github.com/alexa' }
  ],
}
```

No changes to `account`, `prefs`, `notifs`, or `security` shape; only their rendering improves.

---

## 13. Summary of Changes

| Category | Files Created | Files Modified | Files Deleted |
|----------|---------------|----------------|---------------|
| Layout | 1 (`DashboardSidebar.jsx`) | 1 (`DashboardLayout.jsx`) | 1 (`Sidebar.jsx`) |
| Context | – | 1 (`SettingsContext.jsx`) | – |
| Pages | 5 (ProfileTab/*) | 4 (AccountTab, PreferencesTab, NotificationsTab, SecurityTab) | – |
| Hooks | 1 (`useLocalDraft.js`) | – | – |
| Components | 3 (`Avatar`, `Badge`, `ConfirmModal`) | – | – |
| Router | – | 1 (`App.jsx`), 1 (`SettingsPage.jsx`) | – |
| **Total** | **10** | **8** | **1** |
