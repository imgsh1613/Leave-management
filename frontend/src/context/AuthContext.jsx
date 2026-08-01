import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('lm_user');
    const storedToken = localStorage.getItem('lm_token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('lm_token', data.token);
    localStorage.setItem('lm_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('lm_token');
    localStorage.removeItem('lm_user');
    setUser(null);
  };

  const hasRole = (role) => user?.roles?.includes(role);
  const isAdmin = () => hasRole('ROLE_ADMIN');
  const isManager = () => hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN');
  const isEmployee = () => hasRole('ROLE_EMPLOYEE');

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole, isAdmin, isManager, isEmployee }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
