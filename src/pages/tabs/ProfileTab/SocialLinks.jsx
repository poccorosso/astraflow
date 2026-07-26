import { useState } from 'react'

const AVAILABLE_PLATFORMS = [
  { key: 'github',    label: 'GitHub',    icon: '🐙', prefix: 'https://github.com/' },
  { key: 'twitter',   label: 'Twitter',   icon: '🐦', prefix: 'https://twitter.com/' },
  { key: 'linkedin',  label: 'LinkedIn',  icon: '💼', prefix: 'https://linkedin.com/in/' },
  { key: 'website',   label: 'Website',   icon: '🌐', prefix: 'https://' },
]

/**
 * SocialLinks — dynamic list of social media links (max 5).
 *
 * @param {{
 *   links: { platform: string, url: string }[],
 *   onChange: (links: { platform: string, url: string }[]) => void,
 * }} props
 */
export default function SocialLinks({ links = [], onChange }) {
  const maxLinks = 5

  const addLink = (platform) => {
    if (links.length >= maxLinks) return
    const platformDef = AVAILABLE_PLATFORMS.find(p => p.key === platform)
    onChange([...links, { platform, url: platformDef?.prefix || '' }])
  }

  const updateLink = (index, field, value) => {
    const updated = links.map((l, i) => i === index ? { ...l, [field]: value } : l)
    onChange(updated)
  }

  const removeLink = (index) => {
    onChange(links.filter((_, i) => i !== index))
  }

  // Platforms not yet added
  const usedPlatforms = new Set(links.map(l => l.platform))
  const available = AVAILABLE_PLATFORMS.filter(p => !usedPlatforms.has(p.key))

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-700">Social Links</p>
        {links.length < maxLinks && available.length > 0 && (
          <select
            className="rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value=""
            onChange={(e) => {
              if (e.target.value) addLink(e.target.value)
            }}
          >
            <option value="">+ Add link</option>
            {available.map(p => (
              <option key={p.key} value={p.key}>{p.icon} {p.label}</option>
            ))}
          </select>
        )}
      </div>

      {links.length === 0 ? (
        <p className="text-sm text-gray-400 italic">No social links yet. Add one above.</p>
      ) : (
        <div className="space-y-2">
          {links.map((link, i) => {
            const def = AVAILABLE_PLATFORMS.find(p => p.key === link.platform)
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="w-16 text-sm text-gray-500 flex items-center gap-1">
                  {def?.icon} {def?.label}
                </span>
                <input
                  type="text"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={def?.prefix || 'https://'}
                  value={link.url}
                  onChange={e => updateLink(i, 'url', e.target.value)}
                />
                <button
                  onClick={() => removeLink(i)}
                  className="rounded-lg p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="Remove"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
