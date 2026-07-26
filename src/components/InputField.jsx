export default function InputField({ label, textarea, type, ...props }) {
  const id = label.toLowerCase().replace(/\s+/g, '-')
  const cls =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {textarea ? (
        <textarea id={id} className={cls} rows={3} {...props} />
      ) : (
        <input id={id} type={type} className={cls} {...props} />
      )}
    </div>
  )
}
