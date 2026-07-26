import { useSettings } from '../../context/SettingsContext'
import ToggleSwitch from '../../components/ToggleSwitch'

const channels = ['email', 'push', 'sms']
const events = [
  { key: 'mentions', label: 'Mentions', desc: 'When someone @mentions you' },
  { key: 'comments', label: 'Comments', desc: 'When someone comments on your post' },
  { key: 'releases', label: 'Releases', desc: 'New product releases and updates' },
  { key: 'security_alerts', label: 'Security Alerts', desc: 'Important security notifications' },
]

export default function NotificationsTab() {
  const { notifs, updateNotifs, isDirty, saveAll } = useSettings()
  const dirty = isDirty('notifs')

  // Compute stats
  const totalCells = events.length * channels.length
  const enabledCells = events.reduce(
    (sum, ev) => sum + channels.filter(ch => notifs[ev.key]?.[ch]).length,
    0
  )

  const selectAll = (channel) => {
    events.forEach(ev => updateNotifs(ev.key, channel, true))
  }

  const clearAll = (channel) => {
    events.forEach(ev => updateNotifs(ev.key, channel, false))
  }

  const selectAllEvents = () => {
    events.forEach(ev => channels.forEach(ch => updateNotifs(ev.key, ch, true)))
  }

  const clearAllEvents = () => {
    events.forEach(ev => channels.forEach(ch => updateNotifs(ev.key, ch, false)))
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Notification Preferences</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={selectAllEvents}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              Enable All
            </button>
            <button
              onClick={clearAllEvents}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 transition-colors"
            >
              Disable All
            </button>
          </div>
        </div>

        <p className="mb-6 text-sm text-gray-500">
          Choose which events trigger notifications on each channel.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 font-medium text-gray-900">Event</th>
                {channels.map(ch => (
                  <th key={ch} className="pb-3 font-medium text-gray-900 capitalize">
                    <div className="flex items-center gap-2">
                      {ch}
                      <button
                        onClick={() => selectAll(ch)}
                        className="text-xs font-normal text-indigo-500 hover:text-indigo-700"
                        title={`Enable all for ${ch}`}
                      >
                        All
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => clearAll(ch)}
                        className="text-xs font-normal text-gray-400 hover:text-gray-600"
                        title={`Disable all for ${ch}`}
                      >
                        None
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.key} className="border-b last:border-0">
                  <td className="py-4">
                    <p className="font-medium text-gray-900">{ev.label}</p>
                    <p className="text-xs text-gray-400">{ev.desc}</p>
                  </td>
                  {channels.map(ch => (
                    <td key={ch} className="py-4">
                      <ToggleSwitch
                        checked={notifs[ev.key]?.[ch] ?? false}
                        onChange={v => updateNotifs(ev.key, ch, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="mt-6 border-t border-gray-100 pt-4 flex items-center justify-between text-sm">
          <span className="text-gray-500">
            {enabledCells} of {totalCells} notifications enabled
          </span>
          <div className="h-2 w-32 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${(enabledCells / totalCells) * 100}%` }}
            />
          </div>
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
