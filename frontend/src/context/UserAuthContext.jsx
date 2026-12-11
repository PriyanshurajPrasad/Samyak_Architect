import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usersApi, userTokenStorage } from '../api/users.api';

const UserAuthContext = createContext(null);

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserSession = useCallback(async () => {
    try {
      // Only attempt to load session if we have a stored token
      const hasToken = userTokenStorage.getAccessToken() || userTokenStorage.getRefreshToken();
      if (!hasToken) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const res = await usersApi.getMe();
      setUser(res.data?.user || null);
    } catch (err) {
      // 401 is expected for unauthenticated users - handle silently
      if (err.response?.status !== 401) {
        console.error('Failed to load user session:', err);
      }
      userTokenStorage.clear();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserSession();
  }, [loadUserSession]);

  useEffect(() => {
    const handleExpired = () => {
      userTokenStorage.clear();
      setUser(null);
    };
    window.addEventListener('user:session-expired', handleExpired);
    return () => window.removeEventListener('user:session-expired', handleExpired);
  }, []);

  const register = async (payload) => {
    const res = await usersApi.register(payload);
    const { user: registeredUser, accessToken, refreshToken } = res.data || {};
    userTokenStorage.setTokens(accessToken, refreshToken);
    setUser(registeredUser);
    return registeredUser;
  };

  const login = async (credentials) => {
    const res = await usersApi.login(credentials);
    const { user: signedInUser, accessToken, refreshToken } = res.data || {};
    userTokenStorage.setTokens(accessToken, refreshToken);
    setUser(signedInUser);
    return signedInUser;
  };

  const updateProfile = async (payload) => {
    const res = await usersApi.updateProfile(payload);
    const updated = res.data?.user || null;
    setUser(updated);
    return updated;
  };

  const logout = async () => {
    const refreshToken = userTokenStorage.getRefreshToken();
    try {
      await usersApi.logout(refreshToken);
    } catch {
      // Clear local state regardless
    } finally {
      userTokenStorage.clear();
      setUser(null);
    }
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        register,
        login,
        updateProfile,
        logout,
        refreshUser: loadUserSession,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUserAuth = () => {
  const ctx = useContext(UserAuthContext);
  if (!ctx) {
    throw new Error('useUserAuth must be used inside UserAuthProvider');
  }
  return ctx;
};
