"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark";

const THEME_KEY = "wujie_theme";
const THEME_EVENT = "wujie-theme-change";

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);

    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<ThemeMode>).detail;
      if (detail === "dark" || detail === "light") setTheme(detail);
    };
    window.addEventListener(THEME_EVENT, onSync);
    return () => window.removeEventListener(THEME_EVENT, onSync);
  }, []);

  function applyTheme(next: ThemeMode) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {}
    window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: next }));
  }

  return (
    <div
      role="group"
      aria-label="切换浅色或深空主题"
      className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-0.5"
    >
      <button
        type="button"
        onClick={() => applyTheme("light")}
        aria-pressed={theme === "light"}
        title="浅色清透科技风"
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-all ${
          theme === "light"
            ? "bg-white text-[#0F172A] shadow-xs"
            : "text-[var(--dim)] hover:text-[var(--text)]"
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">浅色</span>
      </button>
      <button
        type="button"
        onClick={() => applyTheme("dark")}
        aria-pressed={theme === "dark"}
        title="深空极客曜石风"
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-all ${
          theme === "dark"
            ? "bg-[#1e293b] text-[#38BDF8] shadow-xs"
            : "text-[var(--dim)] hover:text-[var(--text)]"
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">深空</span>
      </button>
    </div>
  );
}
