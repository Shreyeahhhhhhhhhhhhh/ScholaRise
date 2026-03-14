'use client';

import { createContext, useState, useContext, useEffect } from 'react';
import Cookies from 'js-cookie';
import api from '@/api';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('token');
    const loadUser = async () => {
      try {
        if (token) {
          const { data } = await api.get('/profile');
          setUser(data);
        }
      } catch (error) {
        console.error('Failed to load user session', error);
        Cookies.remove('token');
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password });
    Cookies.set('token', data.access_token, { expires: 1 });
    setUser({
      id: data.user_id,
      full_name: data.full_name,
      role: data.role,
      sats_id: data.sats_id
    });
    router.push('/scholarships');
    return data;
  };

  const register = async (userData) => {
    const { data } = await api.post('/register', userData);
    Cookies.set('token', data.access_token, { expires: 1 });
    setUser({
      id: data.user_id,
      full_name: data.full_name,
      role: data.role,
      sats_id: data.sats_id
    });
    router.push('/profile');
    return data;
  };

  const logout = () => {
    Cookies.remove('token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
