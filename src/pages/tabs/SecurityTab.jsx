import { useSettings } from '../../context/SettingsContext'
import ToggleSwitch from '../../components/ToggleSwitch'
import Badge from '../../components/Badge'

export default function SecurityTab() {
  const { security, updateSecurity, isDirty, saveAll } = useSettings()
  const dirty = isDirty('security')

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleString()
    } catch {
      return iso
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Two-Factor Auth */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Two-Factor Authentication</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Enable 2FA</p>
            <p className="text-sm text-gray-500">
              {security.twoFactor
                ? 'Two-factor authentication is active.'
                : 'Add an extra layer of security to your account.'}
            </p>
          </div>
          <ToggleSwitch
            checked={security.twoFactor}
            onChange={v => updateSecurity({ twoFactor: v })}
          />
        </div>

        {security.twoFactor && (
          <div className="mt-5 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
            <div className="mx-auto mb-3 flex h-32 w-32 items-center justify-center rounded-lg bg-white border border-gray-200">
              <div className="text-center">
                <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75z" />
                </svg>
                <p className="mt-2 text-xs text-gray-500">QR Code Placeholder</p>
                <p className="text-xs text-gray-400">Scan with authenticator app</p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Use Google Authenticator, Authy, or any TOTP-compatible app.
            </p>
          </div>
        )}
      </div>

      {/* Active Sessions */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Active Sessions</h2>
        {security.sessions?.length > 0 ? (
          <div className="space-y-3">
            {security.sessions.map((s, i) => (
              <div
                key={i}
                className={`flex items-center justify-between rounded-lg border p-4 ${
                  s.current ? 'border-indigo-200 bg-indigo-50/50' : 'border-gray-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900">{s.device}</p>
                    {s.current && <Badge variant="info">Current</Badge>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    IP: {s.ip}
                    {s.lastActive && (
                      <span className="ml-2">· Last active: {formatTime(s.lastActive)}</span>
                    )}
                  </p>
                </div>
                {!s.current && (
                  <button className="text-xs font-medium text-red-600 hover:text-red-700 hover:underline shrink-0">
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No active sessions</p>
        )}
      </div>

      {/* API Keys */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">API Keys</h2>
        <p className="mb-4 text-sm text-gray-500">
          Manage API keys for programmatic access to your account.
        </p>
        <button className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors">
          + Generate New Key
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
    </div>
  )
}
