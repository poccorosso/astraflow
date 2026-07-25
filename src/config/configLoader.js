/**
 * Config loader — reads config.yaml with fallback to config.json.
 *
 * Usage:
 *   import { loadConfig } from '../config/configLoader'
 *   const config = await loadConfig()
 *   console.log(config.api.base)
 *
 * The config is cached after the first successful load so subsequent
 * calls return synchronously from the cache.
 */

import yaml from 'js-yaml'

/** @type {object|null} */
let cachedConfig = null

/**
 * Resolve the config URL based on the current environment.
 * In production, config files are served from the public directory.
 *
 * @param {'yaml'|'json'} format
 * @returns {string}
 */
function configUrl(format) {
  const base = import.meta.env?.BASE_URL ?? '/'
  return `${base}config.${format}`
}

/**
 * Attempt to load and parse a config file by format.
 *
 * @param {'yaml'|'json'} format
 * @returns {Promise<object|null>}
 */
async function tryLoad(format) {
  try {
    const res = await fetch(configUrl(format))
    if (!res.ok) return null

    const text = await res.text()

    if (format === 'yaml') {
      return yaml.load(text)
    }

    return JSON.parse(text)
  } catch {
    return null
  }
}

/**
 * Load the application configuration.
 *
 * Tries config.yaml first. If that fails, falls back to config.json.
 * The result is cached in memory after the first successful load.
 *
 * @returns {Promise<object>} The merged configuration object
 * @throws {Error} When neither config.yaml nor config.json can be loaded
 */
export async function loadConfig() {
  if (cachedConfig) return cachedConfig

  // Try YAML first, then JSON fallback
  const config = (await tryLoad('yaml')) ?? (await tryLoad('json'))

  if (!config) {
    throw new Error(
      'Unable to load configuration. ' +
      'Ensure config.yaml or config.json is present in the public directory.',
    )
  }

  cachedConfig = config
  return config
}

/**
 * Clear the cached config (useful for testing or hot-reload scenarios).
 */
export function resetConfig() {
  cachedConfig = null
}
