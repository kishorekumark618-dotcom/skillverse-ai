'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  xp: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: String) => Promise<void>;
  register: (email: string, password: String, firstName: string, lastName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user credentials exist in local storage on page load
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: String) => {
    try {
      const response = await api.post('/auth/signin', { email, password });
      if (response.data.success) {
        const { token, refreshToken, id, email: userEmail, firstName, lastName, roles, xp } = response.data.data;

        const loggedUser: User = { id, email: userEmail, firstName, lastName, roles, xp: xp || 0 };

        // Check if switching accounts; if so, clear previous user temp data
        const previousUserStr = localStorage.getItem('user');
        if (previousUserStr) {
          try {
            const prevUser = JSON.parse(previousUserStr);
            if (prevUser.email?.toLowerCase() !== userEmail?.toLowerCase()) {
              localStorage.removeItem('skillverse_sent_emails');
              localStorage.removeItem('completed_lessons_cache');
            }
          } catch (e) {}
        }

        // Store new user's auth session
        localStorage.setItem('accessToken', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(loggedUser));

        setUser(loggedUser);
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Authentication failed';
      throw new Error(msg);
    }
  };

  const register = async (email: string, password: String, firstName: string, lastName: string) => {
    try {
      const response = await api.post('/auth/signup', {
        email,
        password,
        firstName,
        lastName,
        roles: ['student']
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Registration failed');
      }
      // Clear all previous auth tokens and temporary data for fresh new login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('skillverse_sent_emails');
      localStorage.removeItem('completed_lessons_cache');
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(msg);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/signout');
    } catch (e) {
      console.error('Signout request failed', e);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('skillverse_sent_emails');
      localStorage.removeItem('completed_lessons_cache');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
