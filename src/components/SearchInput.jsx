import { useState, useEffect, useRef } from 'react'

/**
 * Debounced search input. Calls onChange(value) after 300ms of inactivity.
 *
 * @param {{
 *   value?: string,
 *   onChange: (value: string) => void,
 *   placeholder?: string,
 * }} props
 */
export default function SearchInput({ value: externalValue = '', onChange, placeholder = 'Search…' }) {
  const [local, setLocal] = useState(externalValue)
  const timerRef = useRef(null)
  const mounted = useRef(false)

  // Sync external value changes into local state
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    setLocal(externalValue)
  }, [externalValue])

  // Debounce: call onChange after 300ms
  const handleChange = (e) => {
    const val = e.target.value
    setLocal(val)

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onChange(val)
    }, 300)
  }

  const handleClear = () => {
    setLocal('')
    if (timerRef.current) clearTimeout(timerRef.current)
    onChange('')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <div className="relative">
      {/* Search icon */}
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>

      <input
        type="text"
        value={local}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {/* Clear button */}
      {local && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-2 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
