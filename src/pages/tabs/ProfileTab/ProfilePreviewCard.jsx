/** @returns {string} server base URL for resolving relative asset paths */
function getServerBaseUrl() {
  try {
    return import.meta.env?.VITE_SERVER_URL || ''
  } catch {
    return ''
  }
}

import Avatar from '../../../components/Avatar'

/**
 * ProfilePreviewCard — live preview of the public profile card.
 *
 * @param {{
 *   profile: { name: string, displayName: string, bio: string, avatar: string|null, cover: string|null },
 *   links: { platform: string, url: string }[],
 * }} props
 */
const PLATFORM_ICONS = {
  github: '🐙',
  twitter: '🐦',
  linkedin: '💼',
  website: '🌐',
}

export default function ProfilePreviewCard({ profile, links = [] }) {
  const socialLinks = links.filter(l => l.url.trim())

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Cover */}
      <div className="h-24">
        {profile.cover ? (
          <img src={profile.cover} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />
        )}
      </div>

      {/* Body */}
      <div className="px-5 pb-5">
        {/* Avatar — overlaps cover */}
        <div className="-mt-10 mb-3">
          <div className="inline-block rounded-full ring-4 ring-white">
            <Avatar src={profile.avatar} name={profile.name} size={72} baseUrl={getServerBaseUrl()} />
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-900">{profile.name || 'Your Name'}</h3>
        <p className="text-sm text-gray-500">@{profile.displayName || 'username'}</p>
        {profile.bio && (
          <p className="mt-2 text-sm text-gray-600">{profile.bio}</p>
        )}

        {/* Social icons */}
        {socialLinks.length > 0 && (
          <div className="mt-3 flex items-center gap-3">
            {socialLinks.map((l, i) => (
              <a
                key={i}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg hover:scale-110 transition-transform"
                title={l.platform}
              >
                {PLATFORM_ICONS[l.platform] || '🔗'}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
