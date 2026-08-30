import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'

// vitest runs without globals, so RTL's auto-cleanup never fires —
// unmount the previous render after every test.
afterEach(() => {
  cleanup()
})

export { render, screen, fireEvent }
