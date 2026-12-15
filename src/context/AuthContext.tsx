import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  role: string;
  store_id: number | null;
  permissions: string[];
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  registerStore: (payload: Record<string, unknown>) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('spx_access_token');
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.data))
      .catch(() => {
        localStorage.removeItem('spx_access_token');
        localStorage.removeItem('spx_refresh_token');
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { access_token, refresh_token, user: u } = res.data.data;
    localStorage.setItem('spx_access_token', access_token);
    localStorage.setItem('spx_refresh_token', refresh_token);
    setUser(u);
    return u as AuthUser;
  };

  const registerStore = async (payload: Record<string, unknown>) => {
    const res = await api.post('/auth/register-store', payload);
    const { access_token, refresh_token, user: u } = res.data.data;
    localStorage.setItem('spx_access_token', access_token);
    localStorage.setItem('spx_refresh_token', refresh_token);
    setUser(u);
    return u as AuthUser;
  };

  const logout = async () => {
    const refresh_token = localStorage.getItem('spx_refresh_token');
    try {
      await api.post('/auth/logout', { refresh_token });
    } catch {
      // ignore network error on logout
    } finally {
      localStorage.removeItem('spx_access_token');
      localStorage.removeItem('spx_refresh_token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, registerStore, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
