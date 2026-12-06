"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadLocalSet, saveLocalSet } from "@/lib/utils";
import type { AuthMeResponse, UserProfile } from "@/types/user";

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  likedIds: Set<number>;
  bookmarkedIds: Set<number>;
  refresh: () => Promise<void>;
  applyAuthResponse: (payload: AuthMeResponse) => void;
  setUserProfile: (next: UserProfile | null) => void;
  logout: () => Promise<void>;
  toggleInteraction: (workId: number, kind: "like" | "bookmark", forceOn?: boolean) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());

  const applyAuthResponse = useCallback((payload: AuthMeResponse) => {
    setUser(payload.user);
    if (payload.user) {
      const mergedLikes = new Set<number>([...loadLocalSet(LIKES_KEY), ...payload.likedIds]);
      const mergedBookmarks = new Set<number>([
        ...loadLocalSet(BOOKMARKS_KEY),
        ...payload.bookmarkedIds,
      ]);
      saveLocalSet(LIKES_KEY, mergedLikes);
      saveLocalSet(BOOKMARKS_KEY, mergedBookmarks);
      setLikedIds(mergedLikes);
      setBookmarkedIds(mergedBookmarks);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as AuthMeResponse;
      applyAuthResponse(data);
    } catch {
      // Offline or static fallback
    } finally {
      setLoading(false);
    }
  }, [applyAuthResponse]);

  useEffect(() => {
    setLikedIds(loadLocalSet(LIKES_KEY));
    setBookmarkedIds(loadLocalSet(BOOKMARKS_KEY));
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setUser(null);
  }, []);

  const toggleInteraction = useCallback(
    (workId: number, kind: "like" | "bookmark", forceOn = false) => {
      const key = kind === "like" ? LIKES_KEY : BOOKMARKS_KEY;
      const set = loadLocalSet(key);
      const nextActive = forceOn ? true : !set.has(workId);
      if (nextActive) set.add(workId);
      else set.delete(workId);
      saveLocalSet(key, set);

      if (kind === "like") setLikedIds(new Set(set));
      else setBookmarkedIds(new Set(set));

      if (user) {
        void fetch("/api/interactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workId, kind, active: nextActive }),
        }).catch(() => {});
      }

      return nextActive;
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      likedIds,
      bookmarkedIds,
      refresh,
      applyAuthResponse,
      setUserProfile: setUser,
      logout,
      toggleInteraction,
    }),
    [user, loading, likedIds, bookmarkedIds, refresh, applyAuthResponse, logout, toggleInteraction],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      loading: false,
      likedIds: new Set(),
      bookmarkedIds: new Set(),
      refresh: async () => {},
      applyAuthResponse: () => {},
      setUserProfile: () => {},
      logout: async () => {},
      toggleInteraction: () => false,
    };
  }
  return ctx;
}
