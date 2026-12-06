"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bookmark, ExternalLink, LogIn, LogOut, Plus, User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function UserNavMenu() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  if (loading) {
    return (
      <div
        className="h-8 w-16 animate-pulse rounded-lg border border-[var(--border)] bg-[var(--surface-alt)]"
        aria-hidden
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--brand)] hover:bg-[var(--surface-alt)]"
      >
        <LogIn className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
        登录
      </Link>
    );
  }

  const initial = (user.displayName || user.handle || "U").slice(0, 1).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1 pl-1.5 pr-2.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--brand)] hover:bg-[var(--surface-alt)]"
      >
        {user.avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={user.avatarUrl}
            alt={user.displayName}
            className="h-6 w-6 shrink-0 rounded-md object-cover"
          />
        ) : (
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white"
            style={{ backgroundColor: user.avatarColor || "#4F46E5" }}
          >
            {initial}
          </span>
        )}
        <span className="hidden max-w-[84px] truncate sm:inline">{user.displayName}</span>
      </button>

      {open ? (
        <div
          role="menu"
          className="shadow-card absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 text-xs"
        >
          <div className="border-b border-[var(--border)] px-2.5 py-2">
            <div className="truncate font-bold text-[var(--text)]">{user.displayName}</div>
            <div className="truncate font-mono text-[11px] text-[var(--dim)]">@{user.handle}</div>
          </div>

          <div className="py-1">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              <User className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              个人主页与设置
            </Link>
            <Link
              href={`/u/${encodeURIComponent(user.handle)}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              查看公开名片
            </Link>
            <Link
              href="/collections"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              我的收藏与草稿
            </Link>
            <Link
              href="/submit"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              提交新作品
            </Link>
          </div>

          <div className="border-t border-[var(--border)] pt-1">
            <button
              type="button"
              onClick={async () => {
                setOpen(false);
                await logout();
                router.refresh();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              退出登录
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
