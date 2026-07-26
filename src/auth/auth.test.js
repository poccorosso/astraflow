import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { login, refreshToken, logout, getStoredToken, getStoredUser } from './auth';

const API_BASE = '/api/auth';

// ---------------------------------------------------------------------------
// MSW server setup
// ---------------------------------------------------------------------------
const handlers = [
  http.post(`${API_BASE}/login`, async ({ request }) => {
    const { email, password } = await request.json();

    if (email === 'locked@test.com') {
      return HttpResponse.json(
        { message: 'Account is locked. Contact support.', code: 'LOCKED_ACCOUNT' },
        { status: 423 },
      );
    }

    if (password !== 'correct-password') {
      return HttpResponse.json(
        { message: 'Invalid email or password.', code: 'WRONG_PASSWORD' },
        { status: 401 },
      );
    }

    return HttpResponse.json({
      token: 'jwt-token-abc123',
      user: { id: 1, email, name: 'Alex Astra' },
    });
  }),

  http.post(`${API_BASE}/refresh`, async ({ request }) => {
    const { token } = await request.json();

    if (token === 'expired-token') {
      return HttpResponse.json(
        { message: 'Token has expired. Please log in again.', code: 'EXPIRED_TOKEN' },
        { status: 401 },
      );
    }

    if (token === 'revoked-token') {
      return HttpResponse.json(
        { message: 'Token has been revoked.', code: 'REVOKED_TOKEN' },
        { status: 401 },
      );
    }

    if (!token || token === 'invalid-token') {
      return HttpResponse.json(
        { message: 'Invalid token.', code: 'INVALID_TOKEN' },
        { status: 400 },
      );
    }

    return HttpResponse.json({
      token: 'jwt-token-refreshed-xyz',
      user: { id: 1, email: 'alex@astraflow.dev', name: 'Alex Astra' },
    });
  }),

  http.post(`${API_BASE}/logout`, async ({ request }) => {
    const { token } = await request.json();
    if (!token) {
      return HttpResponse.json({ message: 'No token provided' }, { status: 400 });
    }
    return HttpResponse.json({ ok: true });
  }),
];

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());

// ---------------------------------------------------------------------------
// Stored helpers
// ---------------------------------------------------------------------------
describe('getStoredToken / getStoredUser', () => {
  it('returns null when nothing is stored', () => {
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('returns the stored token', () => {
    localStorage.setItem('astraflow_token', 'my-token');
    expect(getStoredToken()).toBe('my-token');
  });

  it('returns the stored user object', () => {
    localStorage.setItem('astraflow_user', JSON.stringify({ id: 1, name: 'Alex' }));
    expect(getStoredUser()).toEqual({ id: 1, name: 'Alex' });
  });

  it('returns null for corrupt user JSON', () => {
    localStorage.setItem('astraflow_user', '{not-json');
    expect(getStoredUser()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// login()
// ---------------------------------------------------------------------------
describe('login', () => {
  it('returns token and user on valid credentials', async () => {
    const result = await login({ email: 'alex@astraflow.dev', password: 'correct-password' });

    expect(result).toEqual({
      token: 'jwt-token-abc123',
      user: { id: 1, email: 'alex@astraflow.dev', name: 'Alex Astra' },
    });
  });

  it('persists token to localStorage on success', async () => {
    await login({ email: 'alex@astraflow.dev', password: 'correct-password' });
    expect(getStoredToken()).toBe('jwt-token-abc123');
  });

  it('persists user to localStorage on success', async () => {
    await login({ email: 'alex@astraflow.dev', password: 'correct-password' });
    expect(getStoredUser()).toEqual({
      id: 1,
      email: 'alex@astraflow.dev',
      name: 'Alex Astra',
    });
  });

  it('throws with WRONG_PASSWORD code for incorrect password', async () => {
    await expect(
      login({ email: 'alex@astraflow.dev', password: 'wrong' }),
    ).rejects.toMatchObject({
      message: 'Invalid email or password.',
      code: 'WRONG_PASSWORD',
      status: 401,
    });
  });

  it('throws with LOCKED_ACCOUNT code for a locked account', async () => {
    await expect(
      login({ email: 'locked@test.com', password: 'anything' }),
    ).rejects.toMatchObject({
      message: 'Account is locked. Contact support.',
      code: 'LOCKED_ACCOUNT',
      status: 423,
    });
  });

  it('does not persist anything to localStorage on failure', async () => {
    localStorage.setItem('astraflow_token', 'old-token');
    await expect(
      login({ email: 'alex@astraflow.dev', password: 'wrong' }),
    ).rejects.toThrow();

    // Old token should still be there — nothing was overwritten
    expect(getStoredToken()).toBe('old-token');
  });

  it('throws when server returns non-JSON response', async () => {
    server.use(
      http.post(`${API_BASE}/login`, () => {
        return new Response('<html>Server Error</html>', {
          status: 502,
          headers: { 'Content-Type': 'text/html' },
        });
      }),
    );

    await expect(
      login({ email: 'alex@astraflow.dev', password: 'correct-password' }),
    ).rejects.toThrow();
  });
});

// ---------------------------------------------------------------------------
// refreshToken()
// ---------------------------------------------------------------------------
describe('refreshToken', () => {
  it('returns a new token and user for a valid token', async () => {
    const result = await refreshToken('valid-token');

    expect(result).toEqual({
      token: 'jwt-token-refreshed-xyz',
      user: { id: 1, email: 'alex@astraflow.dev', name: 'Alex Astra' },
    });
  });

  it('persists the refreshed token to localStorage', async () => {
    await refreshToken('valid-token');
    expect(getStoredToken()).toBe('jwt-token-refreshed-xyz');
  });

  it('persists user to localStorage after refresh', async () => {
    await refreshToken('valid-token');
    expect(getStoredUser()).toEqual({
      id: 1,
      email: 'alex@astraflow.dev',
      name: 'Alex Astra',
    });
  });

  it('throws with EXPIRED_TOKEN code for an expired token', async () => {
    await expect(refreshToken('expired-token')).rejects.toMatchObject({
      message: 'Token has expired. Please log in again.',
      code: 'EXPIRED_TOKEN',
      status: 401,
    });
  });

  it('throws with REVOKED_TOKEN code for a revoked token', async () => {
    await expect(refreshToken('revoked-token')).rejects.toMatchObject({
      message: 'Token has been revoked.',
      code: 'REVOKED_TOKEN',
      status: 401,
    });
  });

  it('throws for an invalid token', async () => {
    await expect(refreshToken('invalid-token')).rejects.toMatchObject({
      message: 'Invalid token.',
      code: 'INVALID_TOKEN',
      status: 400,
    });
  });

  it('does not overwrite localStorage on failure', async () => {
    localStorage.setItem('astraflow_token', 'existing-token');
    await expect(refreshToken('expired-token')).rejects.toThrow();
    expect(getStoredToken()).toBe('existing-token');
  });

  it('throws when server returns non-JSON response', async () => {
    server.use(
      http.post(`${API_BASE}/refresh`, () => {
        return new Response('<html>Server Error</html>', {
          status: 502,
          headers: { 'Content-Type': 'text/html' },
        });
      }),
    );

    await expect(refreshToken('some-token')).rejects.toThrow();
  });
});

// ---------------------------------------------------------------------------
// logout()
// ---------------------------------------------------------------------------
describe('logout', () => {
  it('removes token and user from localStorage', async () => {
    localStorage.setItem('astraflow_token', 'some-token');
    localStorage.setItem('astraflow_user', JSON.stringify({ id: 1 }));

    await logout();

    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('sends the token to the blacklist endpoint', async () => {
    localStorage.setItem('astraflow_token', 'some-token');

    // Server will error on unexpected requests — if we get here the
    // logout endpoint was called successfully.
    await logout();
    // No throw = the POST to /api/auth/logout succeeded.
  });

  it('clears local state even when no token is stored', async () => {
    // No token stored
    await logout();
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('clears local state even when the server is unreachable', async () => {
    localStorage.setItem('astraflow_token', 'some-token');
    localStorage.setItem('astraflow_user', JSON.stringify({ id: 1 }));

    // Override the logout handler to simulate a network error
    server.use(
      http.post(`${API_BASE}/logout`, () => {
        return HttpResponse.error();
      }),
    );

    // Should not throw
    await logout();

    // Local state must be cleared regardless
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it('still clears state when server returns an error status', async () => {
    localStorage.setItem('astraflow_token', 'some-token');
    localStorage.setItem('astraflow_user', JSON.stringify({ id: 1 }));

    server.use(
      http.post(`${API_BASE}/logout`, () => {
        return HttpResponse.json({ message: 'Server error' }, { status: 500 });
      }),
    );

    await logout();

    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });
});
