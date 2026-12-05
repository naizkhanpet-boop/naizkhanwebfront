'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import type { User } from './types';

const KEY = 'nz_token';

interface AuthState {
  user: User | null;
  token: string | null;
  ready: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState>({
  user: null,
  token: null,
  ready: false,
  login: () => {},
  logout: () => {}
});

function readToken(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = readToken();
    if (!t) {
      setReady(true);
      return;
    }
    setToken(t);
    api<{ user: User }>('/auth/me', { token: t })
      .then((d) => setUser(d.user))
      .catch(() => {
        try {
          window.localStorage.removeItem(KEY);
        } catch {}
        setToken(null);
      })
      .finally(() => setReady(true));
  }, []);

  const login = useCallback((t: string, u: User) => {
    try {
      window.localStorage.setItem(KEY, t);
    } catch {}
    setToken(t);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
    setToken(null);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, token, ready, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
