import Avatar from '../../components/Avatar'

/** @returns {string} server base URL for resolving relative asset paths */
function getServerBaseUrl() {
  try {
    return import.meta.env?.VITE_SERVER_URL || ''
  } catch {
    return ''
  }
}

const PLATFORM_ICONS = {
  github: '🐙',
  twitter: '🐦',
  linkedin: '💼',
  website: '🌐',
}

/**
 * ProfileHeader — cover image, overlapping avatar, name/bio, and social icons.
 *
 * @param {{
 *   profile: {
 *     name: string,
 *     displayName: string,
 *     bio: string,
 *     avatar: string|null,
 *     cover: string|null,
 *     social: { platform: string, url: string }[],
 *   }
 * }} props
 */
export default function ProfileHeader({ profile }) {
  const socialLinks = (profile.social || []).filter(l => l.url && l.url.trim())

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Cover image or gradient fallback */}
      <div className="h-40 sm:h-48">
        {profile.cover ? (
          <img
            src={profile.cover}
            alt="Cover"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />
        )}
      </div>

      {/* Avatar + info section — overlaps cover */}
      <div className="px-5 sm:px-8 pb-6">
        {/* Avatar ring — overlaps cover */}
        <div className="-mt-12 mb-4">
          <div className="inline-block rounded-full ring-4 ring-white">
            <Avatar src={profile.avatar} name={profile.name} size={96} baseUrl={getServerBaseUrl()} />
          </div>
        </div>

        {/* Name, handle, bio */}
        <h1 className="text-xl font-bold text-gray-900">{profile.name || 'Your Name'}</h1>
        <p className="text-sm text-gray-500">@{profile.displayName || 'username'}</p>
        {profile.bio && (
          <p className="mt-2 text-sm text-gray-600 max-w-2xl">{profile.bio}</p>
        )}

        {/* Social link icons */}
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
