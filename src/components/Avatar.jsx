/**
 * Compute the effective base URL for resolving relative asset paths.
 *
 * Priority:
 * 1. Explicit `baseUrl` argument (from consumer)
 * 2. `VITE_SERVER_URL` env variable (set in .env for dev with a separate backend)
 * 3. Empty string (no resolution — browser treats relative URLs as-is)
 *
 * @param {string} [explicitBase='']
 * @returns {string}
 */
function getEffectiveBaseUrl(explicitBase = '') {
  if (explicitBase) return explicitBase
  try {
    const envUrl = import.meta.env?.VITE_SERVER_URL
    if (envUrl) return envUrl
  } catch { /* import.meta.env unavailable */ }
  return ''
}

/**
 * Resolve a potentially relative URL by prepending a base URL.
 *
 * If `url` is a root-relative path (starts with `/`) and a `baseUrl`
 * is available (from prop, env, or config), it concatenates them.
 *
 * Useful when the backend returns relative paths (e.g. `/uploads/abc.jpg`)
 * that need to be requested against the API server origin.
 *
 * @param {string|null|undefined} url
 * @param {string} [baseUrl='']
 * @returns {string|null|undefined}
 */
function resolveUrl(url, baseUrl = '') {
  const effectiveBase = getEffectiveBaseUrl(baseUrl)
  if (!url || !effectiveBase || !url.startsWith('/') || url.startsWith('//')) {
    return url
  }
  const normalizedBase = effectiveBase.replace(/\/+$/, '')
  return `${normalizedBase}${url}`
}

/**
 * Reusable circular avatar with image or initials fallback.
 *
 * @param {{ src?: string|null, name: string, size?: number, className?: string, status?: 'online'|'offline'|null, baseUrl?: string }} props
 */
export default function Avatar({ src, name, size = 40, className = '', status = null, baseUrl = '' }) {
  const resolvedSrc = resolveUrl(src, baseUrl)
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Deterministic background color from name
  const colors = [
    'bg-indigo-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-rose-500',
    'bg-cyan-500',
    'bg-violet-500',
  ]
  const colorIndex = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length
  const bgColor = colors[colorIndex]

  const statusColors = {
    online: 'bg-emerald-400',
    offline: 'bg-gray-300',
  }

  return (
    <div className={`relative inline-flex shrink-0 ${className}`} style={{ width: size, height: size }}>
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={name}
          className="h-full w-full rounded-full object-cover"
          style={{ width: size, height: size }}
        />
      ) : (
        <span
          className={`inline-flex h-full w-full items-center justify-center rounded-full text-white font-semibold ${bgColor}`}
          style={{ fontSize: size * 0.38 }}
        >
          {initials}
        </span>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white ${statusColors[status]}`}
          style={{ width: size * 0.3, height: size * 0.3 }}
        />
      )}
    </div>
  )
}
