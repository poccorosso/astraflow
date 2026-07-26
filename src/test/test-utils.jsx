import { render as rtlRender } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SettingsProvider } from '../context/SettingsContext'

/**
 * Custom render that wraps with MemoryRouter + SettingsProvider
 * for integration tests.
 *
 * @param {React.ReactElement} ui
 * @param {object} options
 * @param {string} options.route - initial route
 * @param {object} options.providerProps - passed to SettingsProvider
 * @param {object} options.renderOptions - passed to @testing-library/react render
 */
export function renderWithProviders(ui, {
  route = '/settings/profile',
  renderOptions = {},
} = {}) {
  function Wrapper({ children }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </MemoryRouter>
    )
  }

  return {
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
  }
}

/**
 * Render with only MemoryRouter (no SettingsProvider).
 */
export function renderWithRouter(ui, { route = '/settings/profile', renderOptions = {} } = {}) {
  function Wrapper({ children }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        {children}
      </MemoryRouter>
    )
  }
  return {
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
  }
}

export { rtlRender as render }
export * from '@testing-library/react'
