import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skillbloom_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('skillbloom_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('skillbloom_token')));

  const persistAuth = (newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('skillbloom_token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      localStorage.setItem('skillbloom_user', JSON.stringify(newUser));
      setUser(newUser);
    }
  };

  const clearAuth = useCallback(() => {
    localStorage.removeItem('skillbloom_token');
    localStorage.removeItem('skillbloom_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('skillbloom_token')) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      persistAuth(null, data.user);
      return data.user;
    } catch {
      clearAuth();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistAuth(data.token, data.user);
    return data.user;
  };

  const register = async (formData) => {
    const isMultipart = formData instanceof FormData;
    const { data } = await api.post('/auth/register', formData, {
      headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    persistAuth(data.token, data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network error on stateless logout
    }
    clearAuth();
  };

  const updateUser = (updatedUser) => {
    persistAuth(null, updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
