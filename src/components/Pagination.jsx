/**
 * Reusable pagination with page size selector.
 *
 * @param {{
 *   page: number,
 *   limit: number,
 *   total: number,
 *   onPageChange: (page: number) => void,
 *   onLimitChange: (limit: number) => void,
 * }} props
 */
export default function Pagination({ page, limit, total, onPageChange, onLimitChange }) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = Math.min(page * limit, total)

  // Build page number range with ellipsis
  const pages = []
  const maxVisible = 5
  let rangeStart = Math.max(1, page - Math.floor(maxVisible / 2))
  let rangeEnd = Math.min(totalPages, rangeStart + maxVisible - 1)
  if (rangeEnd - rangeStart + 1 < maxVisible) {
    rangeStart = Math.max(1, rangeEnd - maxVisible + 1)
  }

  if (rangeStart > 1) {
    pages.push(1)
    if (rangeStart > 2) pages.push('...')
  }
  for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i)
  if (rangeEnd < totalPages) {
    if (rangeEnd < totalPages - 1) pages.push('...')
    pages.push(totalPages)
  }

  const btnBase = 'flex items-center justify-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors'
  const btnActive = 'bg-indigo-600 text-white'
  const btnInactive = 'text-gray-600 hover:bg-gray-100'
  const btnDisabled = 'text-gray-300 cursor-not-allowed'

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
      {/* Results summary */}
      <p className="text-sm text-gray-500">
        {total === 0
          ? 'No results'
          : `Showing ${start}–${end} of ${total}`}
      </p>

      <div className="flex items-center gap-3">
        {/* Page size selector */}
        <div className="flex items-center gap-1.5">
          <label className="text-xs text-gray-500">Rows:</label>
          <select
            value={limit}
            onChange={e => onLimitChange(Number(e.target.value))}
            className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        {/* Page buttons */}
        <div className="flex items-center gap-1">
          {/* Prev */}
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className={`${btnBase} ${page <= 1 ? btnDisabled : btnInactive}`}
            aria-label="Previous page"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>

          {/* Page numbers */}
          {pages.map((p, i) =>
            p === '...' ? (
              <span key={`ellipsis-${i}`} className="px-1 text-xs text-gray-400">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`${btnBase} min-w-[32px] ${p === page ? btnActive : btnInactive}`}
              >
                {p}
              </button>
            )
          )}

          {/* Next */}
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className={`${btnBase} ${page >= totalPages ? btnDisabled : btnInactive}`}
            aria-label="Next page"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
