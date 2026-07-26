/**
 * Status badge with color variants.
 *
 * @param {{ variant?: 'success'|'warning'|'error'|'info', children: React.ReactNode, className?: string }} props
 */
export default function Badge({ variant = 'info', children, className = '' }) {
  const variants = {
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    warning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    error: 'bg-red-50 text-red-700 ring-red-600/20',
    info: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
