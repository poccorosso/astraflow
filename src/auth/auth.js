const TOKEN_KEY = 'astraflow_token';
const USER_KEY = 'astraflow_user';
const API_BASE = '/api/auth';

/**
 * Login with email + password.
 * Throws on failure; returns { token, user } on success.
 */
export async function login({ email, password }) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || 'Login failed');
    error.code = data.code;
    error.status = res.status;
    throw error;
  }

  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return { token: data.token, user: data.user };
}

/**
 * Refresh an existing token.
 * Throws on failure; returns { token, user } on success.
 */
export async function refreshToken(token) {
  const res = await fetch(`${API_BASE}/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || 'Token refresh failed');
    error.code = data.code;
    error.status = res.status;
    throw error;
  }

  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return { token: data.token, user: data.user };
}

/**
 * Logout — clears session and blacklists the current token on the server.
 * Always clears local state even if the server call fails.
 */
export async function logout() {
  const token = localStorage.getItem(TOKEN_KEY);

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  if (token) {
    try {
      await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
    } catch {
      // Server unreachable — local state is already cleared.
    }
  }
}

/**
 * Return the stored token (or null).
 */
export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Return the stored user object (or null).
 */
export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
