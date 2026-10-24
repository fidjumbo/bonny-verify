import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, getErrorMessage, unwrapData } from "../api.js";

const AuthContext = createContext(null);

function readUser(payload) {
  const data = unwrapData(payload);
  return data?.user || data?.profile || data || null;
}

function readToken(response) {
  const data = unwrapData(response);
  return data?.token || data?.accessToken || data?.access_token || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refreshUser = useCallback(async () => {
    const response = await authApi.me();
    const nextUser = readUser(response);
    setUser(nextUser);
    return nextUser;
  }, []);

  useEffect(() => {
    let alive = true;
    async function restore() {
      const token = localStorage.getItem("bv_token");
      if (!token) {
        if (alive) setReady(true);
        return;
      }
      try {
        const response = await authApi.me();
        if (alive) setUser(readUser(response));
      } catch {
        localStorage.removeItem("bv_token");
        if (alive) setUser(null);
      } finally {
        if (alive) setReady(true);
      }
    }
    restore();
    return () => { alive = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const response = await authApi.login(credentials);
      const token = readToken(response);
      if (token) localStorage.setItem("bv_token", token);
      const returnedUser = readUser(response);
      if (returnedUser && (returnedUser._id || returnedUser.id || returnedUser.email)) {
        setUser(returnedUser);
      } else {
        await refreshUser();
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Unable to sign in.") };
    }
  }, [refreshUser]);

  const register = useCallback(async (payload) => {
    try {
      const response = await authApi.register(payload);
      const token = readToken(response);
      if (token) localStorage.setItem("bv_token", token);
      const returnedUser = readUser(response);
      if (token && returnedUser) setUser(returnedUser);
      else if (token) await refreshUser();
      return { ok: true, requiresLogin: !token };
    } catch (error) {
      return { ok: false, message: getErrorMessage(error, "Unable to create your account.") };
    }
  }, [refreshUser]);

  const logout = useCallback(() => {
    localStorage.removeItem("bv_token");
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user, ready, isAuthenticated: Boolean(user), login, register, logout, refreshUser
  }), [user, ready, login, register, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}