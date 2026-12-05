"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Clock, Flame, Plus, Search, Sparkles } from "lucide-react";
import { WorkCard } from "@/components/WorkCard";
import { TOOL_LIST } from "@/data/tools";
import { loadLocalDrafts } from "@/lib/repository";
import { loadLocalSet, saveLocalSet } from "@/lib/utils";
import type { SceneCategory, ToolName, WorkItem, WorkType } from "@/types/work";

const TYPE_FILTERS: { key: WorkType | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "web", label: "网页作品" },
  { key: "miniprogram", label: "微信小程序" },
  { key: "app", label: "手机 App" },
  { key: "extension", label: "浏览器小工具" },
];

const TOOL_FILTERS: (ToolName | "all")[] = ["all", ...TOOL_LIST];

const SCENE_FILTERS: (SceneCategory | "all")[] = [
  "all",
  "效率工具",
  "创意小游戏",
  "高颜值 UI",
  "AI 套壳实用派",
];

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";

export function PlazaClient({ works }: { works: WorkItem[] }) {
  const [typeFilter, setTypeFilter] = useState<WorkType | "all">("all");
  const [toolFilter, setToolFilter] = useState<ToolName | "all">("all");
  const [sceneFilter, setSceneFilter] = useState<SceneCategory | "all">("all");
  const [sort, setSort] = useState<"hot" | "new">("new");
  const [query, setQuery] = useState("");
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());
  const [localDrafts, setLocalDrafts] = useState<WorkItem[]>([]);

  useEffect(() => {
    setLiked(loadLocalSet(LIKES_KEY));
    setBookmarked(loadLocalSet(BOOKMARKS_KEY));
    setLocalDrafts(loadLocalDrafts());
  }, []);

  function toggleLike(id: number) {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveLocalSet(LIKES_KEY, next);
      return next;
    });
  }

  function toggleBookmark(id: number) {
    setBookmarked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveLocalSet(BOOKMARKS_KEY, next);
      return next;
    });
  }

  const allWorks = useMemo(() => {
    const builtInSlugs = new Set(works.map((w) => w.slug));
    const uniqueDrafts = localDrafts.filter((d) => !builtInSlugs.has(d.slug));
    return [...uniqueDrafts, ...works];
  }, [works, localDrafts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allWorks.filter((w) => {
      if (typeFilter !== "all" && w.type !== typeFilter) return false;
      if (toolFilter !== "all" && !w.tools.includes(toolFilter)) return false;
      if (sceneFilter !== "all" && w.scene !== sceneFilter) return false;
      if (q) {
        const hay = `${w.title} ${w.summary} ${w.author} ${w.tools.join(" ")} ${w.scene}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "hot") return b.likes + b.bookmarks * 2 - (a.likes + a.bookmarks * 2);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allWorks, typeFilter, toolFilter, sceneFilter, sort, query]);

  const hasAnyFilter =
    typeFilter !== "all" || toolFilter !== "all" || sceneFilter !== "all" || query.trim() !== "";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/icon.webp"
              alt="无界造物 WUJIE"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl border border-[var(--border)] object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight sm:text-lg">无界造物 WUJIE</h1>
                <span className="hidden rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--accent)] sm:inline-block">
                  人人都能用 AI 造物
                </span>
              </div>
              <p className="hidden text-xs text-[var(--dim)] sm:block">
                普通人用 AI 做出来的好玩作品 · 边玩边抄，改几个词做出你的版本
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜作品、工具或玩法…"
                className="w-52 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <Link
              href="/collections"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]/60 sm:text-sm"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden />
              <span className="hidden sm:inline">我的收藏</span>
            </Link>

            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-transform active:scale-95 sm:text-sm"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Plus className="h-4 w-4" aria-hidden />
              投稿作品
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-6xl space-y-2.5 border-t border-[var(--border)]/60 px-4 py-3">
          <div className="relative md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜作品、工具或玩法…"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto" role="tablist" aria-label="按形态筛选">
              {TYPE_FILTERS.map((f) => {
                const active = typeFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTypeFilter(f.key)}
                    className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                    style={
                      active
                        ? { background: "var(--text)", color: "var(--bg)" }
                        : { background: "var(--surface-alt)", color: "var(--dim)" }
                    }
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSort("new")}
                aria-pressed={sort === "new"}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm"
                style={{ color: sort === "new" ? "var(--accent)" : "var(--dim)" }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden />
                最新
              </button>
              <button
                type="button"
                onClick={() => setSort("hot")}
                aria-pressed={sort === "hot"}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm"
                style={{ color: sort === "hot" ? "var(--coral)" : "var(--dim)" }}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden />
                热门
              </button>
            </div>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto text-xs">
            <span className="shrink-0 font-semibold text-[var(--dim)]">工具:</span>
            {TOOL_FILTERS.map((tool) => {
              const active = toolFilter === tool;
              return (
                <button
                  key={tool}
                  type="button"
                  onClick={() => setToolFilter(tool)}
                  className="shrink-0 rounded-md border px-2.5 py-1 font-medium transition-colors"
                  style={
                    active
                      ? { borderColor: "var(--accent)", background: "rgba(184, 241, 53, 0.12)", color: "var(--accent)" }
                      : { borderColor: "var(--border)", background: "transparent", color: "var(--dim)" }
                  }
                >
                  {tool === "all" ? "全部" : tool}
                </button>
              );
            })}

            <span className="mx-1 shrink-0 text-[var(--border)]">|</span>

            <span className="shrink-0 font-semibold text-[var(--dim)]">分类:</span>
            {SCENE_FILTERS.map((scene) => {
              const active = sceneFilter === scene;
              return (
                <button
                  key={scene}
                  type="button"
                  onClick={() => setSceneFilter(scene)}
                  className="shrink-0 rounded-md border px-2.5 py-1 font-medium transition-colors"
                  style={
                    active
                      ? { borderColor: "var(--coral)", background: "rgba(255, 107, 74, 0.14)", color: "var(--coral)" }
                      : { borderColor: "var(--border)", background: "transparent", color: "var(--dim)" }
                  }
                >
                  {scene === "all" ? "全部" : scene}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-16">
        {allWorks.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/70 px-6 py-16 text-center">
            <Sparkles className="mx-auto h-11 w-11 text-[var(--accent)]" aria-hidden />
            <h2 className="mt-4 text-2xl font-black tracking-tight">
              第一批真实作品正在路上 ✨
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
              无界造物只收录真实可玩、照着步骤能做出来的作品，拒绝虚假数据。
              不需要懂代码——把你和 AI 的聊天记录贴进投稿工坊，30 秒就能自动整理成漂亮的作品展示页。
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-extrabold"
                style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              >
                <Plus className="h-4 w-4" aria-hidden />
                投稿我的第一个作品
              </Link>
              <Link
                href="/collections"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-5 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--border)]"
              >
                查看我的草稿
              </Link>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 py-20 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-[var(--accent)]" aria-hidden />
            <p className="mt-3 text-lg font-bold">没有找到符合条件的作品</p>
            <p className="mt-1 text-sm text-[var(--dim)]">试试清空搜索词，或切换其他工具和分类。</p>
            {hasAnyFilter ? (
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("all");
                  setToolFilter("all");
                  setSceneFilter("all");
                  setQuery("");
                }}
                className="mt-5 rounded-full bg-[var(--surface-alt)] px-5 py-2 text-sm font-bold text-[var(--text)] hover:bg-[var(--border)]"
              >
                重置全部筛选
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((work) => (
              <WorkCard
                key={`${work.isLocalDraft ? "draft" : "pub"}-${work.slug}`}
                work={work}
                liked={liked.has(work.id)}
                bookmarked={bookmarked.has(work.id)}
                onToggleLike={toggleLike}
                onToggleBookmark={toggleBookmark}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border)]/70 bg-[var(--surface)]/40 py-6 text-xs text-[var(--dim)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
          <p>无界造物 WUJIE · 配方内容默认遵循 CC BY 4.0 共享协议（先审后发，只收真实作品）</p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-[var(--text)]">用户协议</Link>
            <Link href="/privacy" className="hover:text-[var(--text)]">隐私政策</Link>
            <Link href="/submit" className="hover:text-[var(--accent)]">投稿作品</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}