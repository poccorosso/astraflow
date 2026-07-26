/**
 * Audit-log helper for admin mutations.
 *
 * Records a mutation into the audit_log store so the frontend
 * can inspect recent administration actions.
 *
 * @typedef {{ id: string, user_id: string, action: string, target: string|null, detail: object|null, created_at: string }} AuditEntry
 */

/** In-memory store (use a real database in production). @type {AuditEntry[]} */
const store = []

/**
 * Write an entry to the audit log.
 *
 * @param {object} opts
 * @param {string} opts.userId   - UUID of the acting user
 * @param {string} opts.action   - Action name, e.g. 'user.update', 'user.delete', 'config.update'
 * @param {string} [opts.target] - Identifier of the affected resource
 * @param {object} [opts.detail] - Free-form JSON payload with mutation details
 * @returns {AuditEntry}
 */
export function auditLog({ userId, action, target, detail }) {
  const entry = {
    id: crypto.randomUUID(),
    user_id: userId,
    action,
    target: target ?? null,
    detail: detail ?? null,
    created_at: new Date().toISOString(),
  }
  store.push(entry)
  return entry
}

/**
 * Retrieve recent audit log entries, newest first.
 *
 * @param {number} [limit=50]
 * @returns {AuditEntry[]}
 */
export function getAuditLog(limit = 50) {
  return store.slice(-limit).reverse()
}

/**
 * Clear the audit log (useful for testing).
 */
export function clearAuditLog() {
  store.length = 0
}
