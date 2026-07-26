import { useState, useCallback } from 'react'
import { useSettings } from '../../context/SettingsContext'
import InputField from '../../components/InputField'
import AvatarUpload from '../tabs/ProfileTab/AvatarUpload'
import CoverImage from '../tabs/ProfileTab/CoverImage'
import SocialLinks from '../tabs/ProfileTab/SocialLinks'
import ProfilePreviewCard from '../tabs/ProfileTab/ProfilePreviewCard'

/**
 * ProfileOverview — the default tab under /profile.
 * Editable profile form (avatar, cover, name, bio, social links)
 * with a live preview card on the right.
 */
export default function ProfileOverview() {
  const { profile, updateProfile, isDirty, saveAll } = useSettings()

  // Local blob URLs for file previews (not persisted directly)
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar)
  const [coverPreview, setCoverPreview] = useState(profile.cover)

  const handleAvatarChange = useCallback((file) => {
    const url = URL.createObjectURL(file)
    setAvatarPreview(url)
    updateProfile({ avatar: url })
  }, [updateProfile])

  const handleCoverChange = useCallback((file) => {
    const url = URL.createObjectURL(file)
    setCoverPreview(url)
    updateProfile({ cover: url })
  }, [updateProfile])

  const handleSocialChange = useCallback((links) => {
    updateProfile({ social: links })
  }, [updateProfile])

  const dirty = isDirty('profile')

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Left column — form */}
      <div className="lg:col-span-2 space-y-8">
        {/* Avatar + Cover section */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Profile Photo</h2>
          <div className="space-y-6">
            <AvatarUpload
              src={avatarPreview}
              name={profile.name}
              onChange={handleAvatarChange}
              size={96}
            />
            <CoverImage
              src={coverPreview}
              onChange={handleCoverChange}
            />
          </div>
        </div>

        {/* Info section */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Basic Info</h2>
          <div className="space-y-5">
            <InputField
              label="Full Name"
              value={profile.name}
              onChange={e => updateProfile({ name: e.target.value })}
            />
            <InputField
              label="Display Name"
              value={profile.displayName}
              onChange={e => updateProfile({ displayName: e.target.value })}
            />
            <InputField
              label="Bio"
              textarea
              value={profile.bio}
              onChange={e => updateProfile({ bio: e.target.value })}
            />
          </div>
        </div>

        {/* Social links */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">Social Links</h2>
          <SocialLinks
            links={profile.social}
            onChange={handleSocialChange}
          />
        </div>

        {/* Save */}
        <div className="flex items-center gap-4">
          <button
            onClick={saveAll}
            disabled={!dirty}
            className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
              dirty
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            Save Changes
          </button>
          {dirty && (
            <span className="text-xs text-amber-600 font-medium">Unsaved changes</span>
          )}
        </div>
      </div>

      {/* Right column — live preview */}
      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-400">Live Preview</p>
          <ProfilePreviewCard
            profile={{
              name: profile.name,
              displayName: profile.displayName,
              bio: profile.bio,
              avatar: avatarPreview,
              cover: coverPreview,
            }}
            links={profile.social}
          />
        </div>
      </div>
    </div>
  )
}
