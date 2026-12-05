import type { WorkType } from "@/types/work";

export const TYPE_LABEL: Record<WorkType, string> = {
  web: "网页作品",
  miniprogram: "微信小程序",
  app: "手机 App",
  extension: "浏览器小工具",
  desktop: "桌面软件",
};

export function coverHue(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 360;
  }
  return h;
}

export function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, "")}万`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export function extractVariables(prompts: string[]): string[] {
  const seen = new Set<string>();
  const regex = /\{\{([^{}]+)\}\}/g;
  for (const text of prompts) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const name = match[1].trim();
      if (name) seen.add(name);
    }
  }
  return Array.from(seen);
}

export function applyVariables(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([^{}]+)\}\}/g, (full, rawKey: string) => {
    const key = rawKey.trim();
    const replacement = values[key]?.trim();
    return replacement ? replacement : full;
  });
}

export function loadLocalSet(storageKey: string): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is number => typeof item === "number"));
  } catch {
    return new Set();
  }
}

export function saveLocalSet(storageKey: string, values: Set<number>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify([...values]));
  } catch {}
}