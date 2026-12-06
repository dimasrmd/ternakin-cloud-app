import React, { createContext, useContext, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  ApiError,
  authApi,
  type AuthSession,
  type AuthUser,
} from "@/lib/api";
import { appConfig } from "@/lib/config";

const AUTH_STORAGE_KEY = appConfig.authStorageKey;
const LOCAL_USERS_KEY = appConfig.localUsersKey;

interface LocalUserRecord extends AuthUser {
  password: string;
}

const DEFAULT_LOCAL_USERS: LocalUserRecord[] = [
  {
    id: 1,
    firstName: "Borjuis",
    lastName: "Botatuli",
    email: appConfig.demoEmail,
    password: appConfig.demoPassword,
    role: "Inventory Manager",
  },
];

function readLocalUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return DEFAULT_LOCAL_USERS;
    const parsed = JSON.parse(raw) as LocalUserRecord[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_LOCAL_USERS;
  } catch {
    return DEFAULT_LOCAL_USERS;
  }
}

function writeLocalUsers(users: LocalUserRecord[]) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

function readStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed?.token && parsed?.user?.email) return parsed;
    return null;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStoredSession()
  );

  const persistSession = (next: AuthSession | null) => {
    setSession(next);
    try {
      if (next) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await authApi.login(cleanEmail, password);
      persistSession(res);
      return;
    } catch (err) {
      // Jika server merespons 4xx (misal password salah), teruskan error asli ke UI
      if (err instanceof ApiError) {
        throw err;
      }
      // Fallback hanya bila backend HTTP benar-benar tidak dapat dijangkau
      const localUsers = readLocalUsers();
      const matched = localUsers.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );
      if (!matched) {
        throw new Error("Email atau password salah");
      }
      const { password: _pw, ...pubUser } = matched;
      persistSession({ token: `local-${Date.now()}`, user: pubUser });
    }
  };

  const register = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    try {
      const res = await authApi.register({
        ...payload,
        email: cleanEmail,
      });
      persistSession(res);
      return;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      // Fallback offline lokal
      const localUsers = readLocalUsers();
      if (localUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error(
          "Email sudah terdaftar. Silakan login menggunakan akun tersebut."
        );
      }
      const nextId = localUsers.reduce((m, u) => Math.max(m, u.id), 0) + 1;
      const newRecord: LocalUserRecord = {
        id: nextId,
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: cleanEmail,
        password: payload.password,
        role: "Warehouse Staff",
      };
      writeLocalUsers([...localUsers, newRecord]);
      const { password: _pw, ...pubUser } = newRecord;
      persistSession({ token: `local-${Date.now()}`, user: pubUser });
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network failure on logout
    }
    persistSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        isAuthenticated: Boolean(session?.token && session?.user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return ctx;
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}
