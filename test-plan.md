# AstraFlow Testing Implementation Plan

## Objective
Add a comprehensive test suite covering every layer: **pure functions → leaf components → composite components → context/hooks → page integrations → full routing flows**.

---

## Phase 0 — Prerequisite: Install Dependencies

**Add to `package.json` devDependencies:**

| Package | Purpose |
|---|---|
| `vitest` | Test runner (native Vite integration) |
| `@testing-library/react` | Render + query React components |
| `@testing-library/jest-dom` | DOM matchers (`toBeInTheDocument`, `toHaveClass`, etc.) |
| `@testing-library/user-event` | Simulate real user interactions |
| `jsdom` | Browser-like environment for tests |

**Install command:**
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

---

## Phase 1 — Configuration

### 1a. `vitest.config.js` (or merge into `vite.config.js`)
```js
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: true,
  },
})
```

### 1b. `src/test/setup.js`
```js
import '@testing-library/jest-dom'
```

### 1c. Add script to `package.json`
```json
"scripts": {
  "test": "vitest",
  "test:run": "vitest run",
  "test:ui": "vitest --ui"
}
```

---

## Phase 2 — Test File Structure

Co-locate tests next to their source files (`.test.jsx` extension):

```
src/
├── test/
│   ├── setup.js                   # Global test setup
│   └── test-utils.jsx             # Shared render helpers
├── context/
│   └── SettingsContext.test.jsx    # Context provider + hooks tests
├── hooks/
│   └── useLocalDraft.test.js      # Standalone hook tests
├── components/
│   ├── Avatar.test.jsx
│   ├── Badge.test.jsx
│   ├── InputField.test.jsx
│   ├── ToggleSwitch.test.jsx
│   └── ConfirmModal.test.jsx
├── pages/tabs/
│   ├── ProfileTab/
│   │   ├── AvatarUpload.test.jsx
│   │   ├── CoverImage.test.jsx
│   │   ├── SocialLinks.test.jsx
│   │   └── ProfilePreviewCard.test.jsx
│   ├── ProfileTab.test.jsx
│   ├── AccountTab.test.jsx
│   ├── PreferencesTab.test.jsx
│   ├── NotificationsTab.test.jsx
│   └── SecurityTab.test.jsx
├── layout/
│   ├── DashboardLayout.test.jsx
│   └── DashboardSidebar.test.jsx
├── pages/
│   └── SettingsPage.test.jsx
└── App.test.jsx                   # Full routing integration
```

---

## Phase 3 — Unit Tests (Pure Functions)

### `SettingsContext.test.jsx` — `deepMerge` utility

1. Merges nested objects recursively
2. Replaces arrays (not deep-merged)
3. Returns `base` when override is `null`/`undefined` for a key
4. Handles empty objects

### `AccountTab.test.jsx` — `passwordStrength` utility

1. Returns `{ score, label, color }` for:
   - Empty → score 0, "None", gray
   - <8 chars → Weak (score ≤1)
   - ≥8 chars with some variety → Medium (score 2–3)
   - ≥12 chars, mixed case + digits + special → Strong (score 4–5)
2. Score ranges 0–5

---

## Phase 4 — Leaf Component Tests

### `Avatar.test.jsx` (5–8 tests)
| Test Case | Assertion |
|---|---|
| With `src` | Renders `<img>` with correct `src` and `alt` |
| Without `src` | Renders initials fallback (e.g. "AA" for "Alex Astra") |
| Single-word name | Single initial ("M" for "Mona") |
| Empty name | Empty string fallback (or no crash) |
| `status="online"` | Green dot rendered |
| `status="offline"` | Gray dot rendered |
| `status=null` | No dot rendered |
| Custom `size` | Element has correct `width`/`height` |
| Custom `className` | Class appended |

### `Badge.test.jsx` (5 tests)
| Test Case | Assertion |
|---|---|
| Default variant | Renders `children`, has `bg-indigo-50` class |
| `variant="success"` | Has `bg-emerald-50` class |
| `variant="warning"` | Has `bg-amber-50` class |
| `variant="error"` | Has `bg-red-50` class |
| Custom `className` | Additional class applied |

### `InputField.test.jsx` (4–5 tests)
| Test Case | Assertion |
|---|---|
| Text input | Renders `<input>` with correct `id`, `label` |
| Textarea mode | Renders `<textarea>` when `textarea={true}` |
| Label-to-id relationship | `id` derived from label (lowercased, dashes) |
| Custom props pass through | `placeholder`, `value`, `onChange` work |
| Type prop | `<input type="email">` for `type="email"` |

### `ToggleSwitch.test.jsx` (3 tests)
| Test Case | Assertion |
|---|---|
| `checked={true}` | `aria-checked="true"`, indigo bg |
| `checked={false}` | `aria-checked="false"`, gray bg |
| Click fires `onChange(!checked)` | `onChange` called with `true`/`false` |
| Role attribute | `role="switch"` present |

### `ConfirmModal.test.jsx` (6–8 tests)
| Test Case | Assertion |
|---|---|
| `open={false}` | Returns `null` (nothing rendered) |
| `open={true}` | Renders modal with title, message, buttons |
| Default props | Default title "Are you sure?", confirm text "Confirm" |
| `danger` mode | Confirm button has red styling |
| `requireTyping` disabled | Button disabled until exact text typed |
| `onCancel` fires | Clicking "Cancel" or backdrop calls `onCancel` |
| `onConfirm` fires | Clicking confirm calls `onConfirm` |
| State reset | After confirm/cancel, typed text resets |

---

## Phase 5 — Composite Component Tests

### `AvatarUpload.test.jsx` (3–4 tests)
| Test Case | Assertion |
|---|---|
| Click triggers file input | Hidden `<input type="file">` click simulated |
| File selected calls `onChange` | `onChange` receives the File object |
| Avatar renders | `<Avatar>` with passed `src` and `name` |
| Hover overlay appears | Overlay div with camera icon |

### `CoverImage.test.jsx` (3 tests)
| Test Case | Assertion |
|---|---|
| With `src` | Renders `<img>` with the source |
| Without `src` | Renders gradient fallback div |
| File change fires `onChange` | `onChange` called with File |

### `SocialLinks.test.jsx` (5–6 tests)
| Test Case | Assertion |
|---|---|
| Empty links | Shows "No social links yet" italic message |
| Add link from dropdown | Selecting a platform adds a row |
| Max 5 links | Dropdown hidden / disabled at 5 |
| Update URL input | `onChange` called with updated array |
| Remove link | `onChange` called with removed item |
| Available platforms filter | Already-used platforms not in dropdown |

### `ProfilePreviewCard.test.jsx` (5–6 tests)
| Test Case | Assertion |
|---|---|
| Full profile | Renders name, displayName, bio, avatar, cover |
| Missing cover | Gradient fallback rendered |
| Missing avatar | Initials fallback via `<Avatar>` |
| Empty name/bio | Fallback text "Your Name", bio not rendered |
| Social links rendered | Only non-empty URLs shown as links |
| No social links | No social section rendered |

---

## Phase 6 — Context Integration Tests

### `SettingsContext.test.jsx`

**Wrapper helper pattern:**
```jsx
function renderWithContext(ui, { providerProps } = {}) {
  return render(
    <SettingsProvider {...providerProps}>
      {ui}
    </SettingsProvider>
  )
}
```

### 6a. Default State
| Test | Assertion |
|---|---|
| Default shape matches spec | `profile`, `account`, `prefs`, `notifs`, `security` keys exist with correct defaults |
| `isDirty` starts false | All sections return `false` |
| `toast` starts null | `toast` is `null` |

### 6b. Update Functions
| Test | Assertion |
|---|---|
| `updateProfile` updates `profile` | Value changes, section becomes dirty |
| `updateAccount` updates `account` | Value changes, section becomes dirty |
| `updatePrefs` updates `prefs` | Value changes, section becomes dirty |
| `updateSecurity` updates `security` | Value changes, section becomes dirty |
| `updateNotifs(event, channel, value)` | Deep-updates correct cell, `notifs` dirty |
| Partial update doesn't destroy other fields | Only specified key changes |
| Multiple sections dirty independently | Dirty set has multiple entries |

### 6c. Save & Reset
| Test | Assertion |
|---|---|
| `saveAll` persists to localStorage | `localStorage.setItem` called with JSON |
| `saveAll` clears dirty set | All sections return `isDirty=false` |
| `saveAll` sets `lastSaved` | ISO timestamp, non-null |
| `saveAll` sets toast | `toast = { message, type: 'success' }` |
| Toast auto-clears after 3s | `vi.useFakeTimers()` + advance |
| `resetTab(section)` reverts draft | Draft equals saved for that section |
| `resetTab` leaves other dirty | Other sections remain dirty |

### 6d. localStorage Integration
| Test | Assertion |
|---|---|
| Loads persisted data on mount | Mock `getItem` returns custom data |
| Merges with defaults for missing keys | New keys from defaults preserved |
| Handles corrupt localStorage | Falls back to defaults (no crash) |
| Handles missing key | Falls back to defaults |

---

## Phase 7 — Tab Page Integration Tests

Each tab test pattern:
1. Render inside `<SettingsProvider>` + `<MemoryRouter>`
2. Verify UI renders from context defaults
3. Simulate interactions that update context
4. Verify dirty indicator + save button state

### `ProfileTab.test.jsx` (~6 tests)
- Renders all three card sections (Profile Photo, Basic Info, Social Links)
- Changing name/displayName/bio marks dirty
- Save button disabled when clean, enabled when dirty
- "Unsaved changes" indicator visible when dirty
- AvatarUpload/CoverImage wired to `updateProfile`
- ProfilePreviewCard visible with live data

### `AccountTab.test.jsx` (~6 tests)
- Email InputField renders with default `account.email`
- Password field: empty → no bar; typing → strength bar + label
- passwordStrength edge cases: weak/medium/strong
- "Delete Account" button opens ConfirmModal
- ConfirmModal requires typing "DELETE"
- Save button state

### `PreferencesTab.test.jsx` (~5 tests)
- Dark Mode toggle reflects `prefs.darkMode`
- Language select shows correct value
- Font Size range slider at correct position
- Reduced Motion toggle renders
- Changing any preference marks dirty

### `NotificationsTab.test.jsx` (~5 tests)
- Renders 4×3 matrix (12 ToggleSwitches)
- Each toggle reflects `notifs` state
- Toggling marks dirty
- "Enable All"/"Disable All" toggle column
- Summary bar shows `X of 12 enabled`

### `SecurityTab.test.jsx` (~5 tests)
- 2FA toggle reflects `security.twoFactor`
- Enabling 2FA shows QR placeholder
- Sessions list renders from `security.sessions`
- Current session shows "Current" badge
- Empty sessions: "No active sessions"

---

## Phase 8 — Layout & Routing Integration

### `DashboardSidebar.test.jsx` (~4 tests)
- Renders 5 nav links matching tabs array
- Active link has `bg-indigo-50` class
- User card renders with `profile.name`, `profile.displayName`
- Collapse toggle works
- Mobile overlay + hamburger button

### `DashboardLayout.test.jsx` (~4 tests)
- Renders sidebar + header + `<Outlet />`
- Breadcrumb shows correct label from pathname
- Toast renders when `toast` is non-null
- Toast close button calls `clearToast`

### `SettingsPage.test.jsx` (~4 tests)
- `/settings` redirects to `/settings/profile`
- `/settings/profile` renders `<ProfileTab />`
- `/settings/bogus` redirects to `/settings/profile`
- All five routes render their tab components

### `App.test.jsx` (Full Integration, ~5 tests)
- `/` redirects to `/settings/profile`
- Sidebar nav clicks change route
- Each tab reads from same context instance
- Full save flow: modify → save → toast visible → disappears

---

## Phase 9 — Edge Cases & Error States

| Scenario | What to Test |
|---|---|
| **Corrupt localStorage** | `localStorage.getItem` returns `"{invalid json"` → app loads defaults |
| **localStorage quota exceeded** | `localStorage.setItem` throws → no crash, save fails silently |
| **Empty sessions array** | SecurityTab shows "No active sessions" |
| **All notifications disabled** | Summary shows "0 of 12 enabled" |
| **Max social links (5)** | Add link dropdown disappears/hidden |
| **Empty profile fields** | PreviewCard shows fallback text "Your Name" |
| **Very long name** | Avatar initials truncation (first 2 letters) |
| **Rapid toggles** | Multiple `updateNotifs` calls don't clobber |
| **Reset mid-edit** | After changing a field, `resetTab` reverts |
| **Simultaneous dirty sections** | Two tabs modified, saveAll persists both |

---

## Phase 10 — Test Helpers (`src/test/`)

### `src/test/test-utils.jsx`
```jsx
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SettingsProvider } from '../context/SettingsContext'

// Render with context + router
export function renderWithProviders(
  ui,
  {
    initialEntries = ['/settings/profile'],
    route = '/settings/profile',
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <SettingsProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path={route} element={children} />
            <Route path="/settings/*" element={children} />
          </Routes>
        </MemoryRouter>
      </SettingsProvider>
    )
  }
  return { ...render(ui, { wrapper: Wrapper, ...renderOptions }) }
}
```

---

## Order of Implementation (Recommended)

```
 1. Dependencies + Config        (10 mins)
 2. test/setup.js + test-utils   (15 mins)
 3. Avatar.test.jsx              (10 mins)  — simplest component
 4. Badge.test.jsx               (5 mins)
 5. InputField.test.jsx          (10 mins)
 6. ToggleSwitch.test.jsx        (10 mins)
 7. ConfirmModal.test.jsx        (20 mins)  — most complex leaf
 8. ProfilePreviewCard.test.jsx  (10 mins)
 9. AvatarUpload.test.jsx        (10 mins)
10. CoverImage.test.jsx          (5 mins)
11. SocialLinks.test.jsx         (20 mins)  — interactive, multi-state
12. SettingsContext.test.jsx     (30 mins)  — core state, localStorage mock
13. useLocalDraft.test.js        (15 mins)  — standalone hook
14. ProfileTab.test.jsx          (20 mins)  — first integration tab
15. AccountTab.test.jsx          (20 mins)
16. PreferencesTab.test.jsx      (15 mins)
17. NotificationsTab.test.jsx    (20 mins)
18. SecurityTab.test.jsx         (20 mins)
19. DashboardSidebar.test.jsx    (15 mins)
20. DashboardLayout.test.jsx     (15 mins)
21. SettingsPage.test.jsx        (15 mins)
22. App.test.jsx                 (25 mins)  — full integration
```

**Estimated total: ~5–6 hours**

---

## What NOT to Test

- Visual/regression screenshots (no Playwright/Storybook)
- Animation CSS classes (`animate-slide-up`)
- Tailwind responsive breakpoints (browser-level)
- 3rd-party library internals (`react-router-dom` Navigate)
- Accessibility axe/wave audits
- Performance benchmarks

---

## Summary

| Layer | Files | Tests | Priority |
|---|---|---|---|
| Pure functions | 1 file, ~6 tests | Logic bugs | 🔴 Critical |
| Leaf components | 5 files, ~25 tests | UI edge cases | 🔴 Critical |
| Composite components | 4 files, ~15 tests | Interaction wiring | 🟡 High |
| Context / hooks | 2 files, ~20 tests | Data corruption | 🔴 Critical |
| Tab pages | 5 files, ~25 tests | Multi-component integration | 🟡 High |
| Layout + Routing | 4 files, ~15 tests | Navigation breaks | 🟢 Medium |
| Full integration | 1 file, ~10 tests | End-to-end flow | 🟢 Medium |
| **Total** | **~22 files, ~116 tests** | | |
