import { useState, useMemo } from 'react'
import { useSettings } from '../../context/SettingsContext'
import InputField from '../../components/InputField'
import Badge from '../../components/Badge'
import ConfirmModal from '../../components/ConfirmModal'

function passwordStrength(pw) {
  if (!pw) return { score: 0, label: 'None', color: 'bg-gray-200' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-400' }
  if (score <= 3) return { score, label: 'Medium', color: 'bg-amber-400' }
  return { score, label: 'Strong', color: 'bg-emerald-500' }
}

export default function AccountTab() {
  const { account, updateAccount, isDirty, saveAll } = useSettings()
  const [password, setPassword] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const strength = useMemo(() => passwordStrength(password), [password])
  const dirty = isDirty('account') || password.length > 0

  return (
    <div className="max-w-2xl space-y-8">
      {/* Email */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Email</h2>
        <InputField
          label="Email Address"
          type="email"
          value={account.email}
          onChange={e => updateAccount({ email: e.target.value })}
        />
        <div className="mt-2 flex items-center gap-2">
          <Badge variant="success">Verified ✓</Badge>
          <span className="text-xs text-gray-400">Your email has been verified.</span>
        </div>
      </div>

      {/* Password */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Password</h2>
        <InputField
          label="New Password"
          type="password"
          value={password}
          placeholder="Leave blank to keep current"
          onChange={e => setPassword(e.target.value)}
        />

        {password && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500">Password strength</span>
              <span className={`text-xs font-medium ${
                strength.label === 'Strong' ? 'text-emerald-600' :
                strength.label === 'Medium' ? 'text-amber-600' :
                'text-red-600'
              }`}>{strength.label}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                style={{ width: `${(strength.score / 5) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-red-600">Danger Zone</h2>
        <p className="mb-4 text-sm text-gray-500">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
        >
          Delete Account
        </button>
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

      {/* Confirm modal */}
      <ConfirmModal
        open={showDeleteModal}
        title="Delete Account"
        message="This action is irreversible. All your data will be permanently removed."
        confirmText="Delete Account"
        danger
        requireTyping="DELETE"
        onConfirm={() => setShowDeleteModal(false)}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  )
}
