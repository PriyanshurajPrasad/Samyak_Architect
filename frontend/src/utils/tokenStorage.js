const LEGACY_KEYS = ['arch_studio_access_token', 'arch_studio_refresh_token'];

// Hold short-lived tokens strictly in JS memory (never localStorage or sessionStorage).
// Persistent browser sessions rely on HTTP-only cookies managed by the backend.
let memoryAccessToken = null;
let memoryRefreshToken = null;

export const tokenStorage = {
  getAccessToken() {
    return memoryAccessToken;
  },
  getRefreshToken() {
    return memoryRefreshToken;
  },
  setTokens(accessToken, refreshToken) {
    memoryAccessToken = accessToken || null;
    if (refreshToken !== undefined) {
      memoryRefreshToken = refreshToken || null;
    }
  },
  clear() {
    memoryAccessToken = null;
    memoryRefreshToken = null;
    try {
      LEGACY_KEYS.forEach((key) => {
        sessionStorage.removeItem(key);
        localStorage.removeItem(key);
      });
    } catch {
      // Ignore storage errors in restricted environments
    }
  },
};
