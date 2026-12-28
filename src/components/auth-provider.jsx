"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch, clearToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const data = await apiFetch("/api/users/me");
      setUser(data.user);
      setStats(data.stats || null);
      return data.user;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        clearToken();
        setUser(null);
        setStats(null);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (isPending) return;
    if (!session?.user) {
      clearToken();
      if (!cancelled) {
        setUser(null);
        setStats(null);
        setLoading(false);
      }
      return () => {
        cancelled = true;
      };
    }
    setLoading(true);
    clearToken();
    loadProfile().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user?.id, loadProfile]);

  const login = useCallback(
    async (email, password) => {
      const res = await authClient.signIn.email({ email, password });
      if (res?.error) {
        throw new Error(res.error.message || "Invalid email or password.");
      }
      clearToken();
      await refetch();
      return res;
    },
    [refetch]
  );

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // ignore network errors on signout
    }
    clearToken();
    setUser(null);
    setStats(null);
    router.push("/");
  }, [router]);

  const refreshProfile = useCallback(async () => {
    clearToken();
    return loadProfile();
  }, [loadProfile]);

  const value = useMemo(
    () => ({
      user,
      stats,
      loading: loading || isPending,
      session,
      login,
      logout,
      refreshProfile,
      setUser,
      setStats,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      isSeller: user?.role === "seller",
      isApprovedSeller: user?.role === "admin" || (user?.role === "seller" && user?.sellerStatus === "approved"),
    }),
    [user, stats, loading, isPending, session, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
