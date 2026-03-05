import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/client';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('epk_token');
    if (token) {
      authApi.me()
        .then(setUser)
        .catch(() => localStorage.removeItem('epk_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem('epk_token', data.access_token);
    const me = await authApi.me();
    setUser(me);
    return me;
  };

  const register = async (email, password, artist_name) => {
    const data = await authApi.register({ email, password, artist_name });
    localStorage.setItem('epk_token', data.access_token);
    const me = await authApi.me();
    setUser(me);
    return me;
  };

  const logout = () => {
    localStorage.removeItem('epk_token');
    setUser(null);
    window.location.href = '/login';
  };

  const refreshUser = async () => {
    const me = await authApi.me();
    setUser(me);
    return me;
  };

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
