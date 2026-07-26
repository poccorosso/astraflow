import { useState } from 'react'

/**
 * Reusable confirmation dialog.
 *
 * @param {{
 *   open: boolean,
 *   title?: string,
 *   message?: string,
 *   confirmText?: string,
 *   danger?: boolean,
 *   requireTyping?: string,
 *   onConfirm: () => void,
 *   onCancel: () => void,
 * }} props
 */
export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message = '',
  confirmText = 'Confirm',
  danger = false,
  requireTyping = '',
  onConfirm,
  onCancel,
}) {
  const [typed, setTyped] = useState('')

  if (!open) return null

  const confirmDisabled = requireTyping ? typed !== requireTyping : false

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {message && <p className="mt-2 text-sm text-gray-500">{message}</p>}

        {requireTyping && (
          <div className="mt-4">
            <p className="mb-1 text-xs text-gray-500">
              Type <span className="font-mono font-bold">{requireTyping}</span> to confirm:
            </p>
            <input
              type="text"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={typed}
              onChange={e => setTyped(e.target.value)}
              placeholder={requireTyping}
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => { setTyped(''); onCancel() }}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => { setTyped(''); onConfirm() }}
            disabled={confirmDisabled}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
              danger
                ? 'bg-red-600 hover:bg-red-700 disabled:bg-red-300'
                : 'bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
