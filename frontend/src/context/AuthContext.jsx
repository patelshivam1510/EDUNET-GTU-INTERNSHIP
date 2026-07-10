// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { AuthService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token    = localStorage.getItem('trustscan_token');
    const savedUser = localStorage.getItem('trustscan_user');
    if (token && savedUser) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUser(JSON.parse(savedUser));
        } else {
          _clearSession();
        }
      } catch {
        _clearSession();
      }
    }
    setLoading(false);
  }, []);

  const _clearSession = () => {
    localStorage.removeItem('trustscan_token');
    localStorage.removeItem('trustscan_user');
    setUser(null);
  };

  const login = async (email, password) => {
    const res = await AuthService.login({ email, password });
    localStorage.setItem('trustscan_token', res.data.token);
    localStorage.setItem('trustscan_user',  JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const register = async (formData) => {
    const res = await AuthService.register(formData);
    localStorage.setItem('trustscan_token', res.data.token);
    localStorage.setItem('trustscan_user',  JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    _clearSession();
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    localStorage.setItem('trustscan_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
