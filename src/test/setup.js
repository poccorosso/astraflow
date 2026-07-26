import '@testing-library/jest-dom'

// Vitest 4.x with jsdom doesn't provide a working localStorage in Node 26.
// We provide a simple in-memory implementation for all tests.
if (typeof localStorage === 'undefined' || localStorage === null) {
  const store = new Map();
  const mockLocalStorage = {
    getItem: (key) => store.get(String(key)) ?? null,
    setItem: (key, value) => store.set(String(key), String(value)),
    removeItem: (key) => store.delete(String(key)),
    clear: () => store.clear(),
    get length() { return store.size; },
    key: (index) => [...store.keys()][index] ?? null,
  };

  Object.defineProperty(globalThis, 'localStorage', {
    value: mockLocalStorage,
    writable: true,
    configurable: true,
  });
}
