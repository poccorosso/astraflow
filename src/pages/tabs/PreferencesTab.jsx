import { useSettings } from '../../context/SettingsContext'
import ToggleSwitch from '../../components/ToggleSwitch'

const FONT_SIZES = [
  { value: 'sm', label: 'Small' },
  { value: 'base', label: 'Default' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra Large' },
]

export default function PreferencesTab() {
  const { prefs, updatePrefs, isDirty, saveAll } = useSettings()
  const dirty = isDirty('prefs')

  return (
    <div className="max-w-2xl space-y-8">
      {/* Theme */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Theme</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Dark Mode</p>
            <p className="text-sm text-gray-500">Switch between light and dark themes</p>
          </div>
          <ToggleSwitch
            checked={prefs.darkMode}
            onChange={v => updatePrefs({ darkMode: v })}
          />
        </div>
      </div>

      {/* Display */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Display</h2>
        <div className="space-y-6">
          {/* Language */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Language</p>
              <p className="text-sm text-gray-500">Interface language</p>
            </div>
            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={prefs.language}
              onChange={e => updatePrefs({ language: e.target.value })}
            >
              <option value="en">English</option>
              <option value="zh">中文</option>
              <option value="ja">日本語</option>
              <option value="ko">한국어</option>
            </select>
          </div>

          {/* Font Size */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-medium text-gray-900">Font Size</p>
                <p className="text-sm text-gray-500">Adjust text size across the app</p>
              </div>
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                {FONT_SIZES.find(f => f.value === prefs.fontSize)?.label || 'Default'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="1"
              value={FONT_SIZES.findIndex(f => f.value === prefs.fontSize)}
              onChange={e => updatePrefs({ fontSize: FONT_SIZES[Number(e.target.value)].value })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between mt-1">
              {FONT_SIZES.map(f => (
                <span key={f.value} className="text-xs text-gray-400">{f.label}</span>
              ))}
            </div>
          </div>

          {/* Reduced Motion */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Reduced Motion</p>
              <p className="text-sm text-gray-500">Minimize animations and transitions</p>
            </div>
            <ToggleSwitch
              checked={prefs.reducedMotion}
              onChange={v => updatePrefs({ reducedMotion: v })}
            />
          </div>
        </div>
      </div>

      {/* Regional */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Regional</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Time Zone</p>
            <p className="text-sm text-gray-500">Display and schedule in your local time</p>
          </div>
          <select
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={prefs.timezone}
            onChange={e => updatePrefs({ timezone: e.target.value })}
          >
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern (US)</option>
            <option value="America/Chicago">Central (US)</option>
            <option value="America/Denver">Mountain (US)</option>
            <option value="America/Los_Angeles">Pacific (US)</option>
            <option value="Europe/London">London</option>
            <option value="Europe/Berlin">Berlin</option>
            <option value="Asia/Shanghai">Shanghai</option>
            <option value="Asia/Tokyo">Tokyo</option>
          </select>
        </div>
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
