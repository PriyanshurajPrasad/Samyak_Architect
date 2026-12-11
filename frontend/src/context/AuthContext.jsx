import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api';
import { tokenStorage } from '../utils/tokenStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      // Only attempt to load session if we have a stored token
      const hasToken = tokenStorage.getAccessToken() || tokenStorage.getRefreshToken();
      if (!hasToken) {
        setAdmin(null);
        setIsLoading(false);
        return;
      }
      // Restore active administrator session from HTTP-only backend cookies (or active in-memory token)
      const res = await authApi.getMe();
      setAdmin(res.data?.admin || null);
    } catch (err) {
      // 401 is expected for unauthenticated users - handle silently
      if (err.response?.status !== 401) {
        console.error('Failed to load admin session:', err);
      }
      tokenStorage.clear();
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    const handleExpired = () => {
      tokenStorage.clear();
      setAdmin(null);
    };
    window.addEventListener('auth:session-expired', handleExpired);
    return () => window.removeEventListener('auth:session-expired', handleExpired);
  }, []);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    const { admin: adminUser, accessToken, refreshToken } = res.data || {};
    tokenStorage.setTokens(accessToken, refreshToken);
    setAdmin(adminUser);
    return adminUser;
  };

  const logout = async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      await authApi.logout(refreshToken);
    } catch {
      // Clear local session even if server logout call fails
    } finally {
      tokenStorage.clear();
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        isLoading,
        login,
        logout,
        refreshProfile: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
