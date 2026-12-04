import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authStorage, dailyMeApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authStorage.getUser());
  const [token, setToken] = useState(() => authStorage.getToken());
  const [authLoading, setAuthLoading] = useState(() => Boolean(authStorage.getToken()));

  // Verify stored JWT with GET /api/auth/me on initial app load
  useEffect(() => {
    const storedToken = authStorage.getToken();
    if (!storedToken) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;
    dailyMeApi.auth
      .me()
      .then((res) => {
        if (!isMounted) return;
        if (res?.user) {
          setUser(res.user);
          authStorage.setUser(res.user);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        authStorage.clear();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (isMounted) setAuthLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await dailyMeApi.auth.login({ email, password });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res;
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    return dailyMeApi.auth.signup({ name, email, password });
  }, []);

  const logout = useCallback(() => {
    authStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    authLoading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
