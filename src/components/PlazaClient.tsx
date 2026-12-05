"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Flame, Plus, Search, Sparkles, X, ExternalLink } from "lucide-react";
import { WorkCard } from "@/components/WorkCard";
import { loadLocalSet, saveLocalSet } from "@/lib/utils";
import type { SceneCategory, ToolName, WorkItem, WorkType } from "@/types/work";

const TYPE_FILTERS: { key: WorkType | "all"; label: string }[] = [
  { key: "all", label: "全部形态" },
  { key: "web", label: "Web 网页" },
  { key: "miniprogram", label: "微信小程序" },
  { key: "app", label: "移动 App" },
  { key: "extension", label: "浏览器插件" },
];

const TOOL_FILTERS: (ToolName | "all")[] = [
  "all", "Cursor", "Lovable", "Bolt.new", "Claude Code", "v0", "Expo",
];

const SCENE_FILTERS: (SceneCategory | "all")[] = [
  "all", "效率工具", "创意小游戏", "高颜值 UI", "AI 套壳实用派",
];

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";

export function PlazaClient({ works }: { works: WorkItem[] }) {
  const [typeFilter, setTypeFilter] = useState<WorkType | "all">("all");
  const [toolFilter, setToolFilter] = useState<ToolName | "all">("all");
  const [sceneFilter, setSceneFilter] = useState<SceneCategory | "all">("all");
  const [sort, setSort] = useState<"hot" | "new">("hot");
  const [query, setQuery] = useState("");
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  useEffect(() => {
    setLiked(loadLocalSet(LIKES_KEY));
    setBookmarked(loadLocalSet(BOOKMARKS_KEY));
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = works.filter((w) => {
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
  }, [works, typeFilter, toolFilter, sceneFilter, sort, query]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/icon.webp"
              alt="无界造物 WUJIE"
              className="h-9 w-9 rounded-xl border border-[var(--border)] object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight sm:text-lg">
                  无界造物 WUJIE
                </h1>
                <span className="hidden rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] sm:inline-block">
                  Boundless Creation
                </span>
              </div>
              <p className="hidden text-xs text-[var(--dim)] sm:block">
                AI 编程作品上手体验 · 可抄作业的 Prompt 实战配方库
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜作品、工具或场景…"
                className="w-56 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold transition-transform active:scale-95"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Plus className="h-4 w-4" aria-hidden />
              投稿作品
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-6xl space-y-2.5 border-t border-[var(--border)]/60 px-4 py-3">
          <div className="relative md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜作品、工具或场景…"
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
                onClick={() => setSort("hot")}
                aria-pressed={sort === "hot"}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm"
                style={{ color: sort === "hot" ? "var(--coral)" : "var(--dim)" }}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden />
                热门
              </button>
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

            <span className="shrink-0 font-semibold text-[var(--dim)]">场景:</span>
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

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16">
        {filtered.length === 0 ? (
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 py-20 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-[var(--accent)]" aria-hidden />
            <p className="mt-3 text-lg font-bold">没有找到符合条件的作品</p>
            <p className="mt-1 text-sm text-[var(--dim)]">试试清空搜索词，或切换其他工具与形态筛选。</p>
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
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((work) => (
              <WorkCard
                key={work.id}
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

      {showSubmitModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="投稿作品"
        >
          <div className="w-full max-w-md rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  Phase 2 即将上线
                </span>
                <h2 className="mt-2 text-xl font-black">投稿你的 Vibe Coding 作品</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                aria-label="关闭弹窗"
                className="rounded-full p-1.5 text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              Phase 2 将上线「<strong className="text-[var(--text)]">粘贴原始 AI 对话 → 一键提炼 3 步 Prompt 菜谱</strong>」功能。冷启动期间，你可以通过 GitHub Issue 直接提交作品链接与聊天记录。
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href="https://github.com/Echo-moli/wujie-creation/issues/new?title=%5B%E4%BD%9C%E5%93%81%E6%8A%95%E7%A8%BF%5D%20"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold"
                style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              >
                前往 GitHub 提交作品
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-full bg-[var(--surface-alt)] px-5 py-2.5 text-sm font-bold text-[var(--dim)] hover:text-[var(--text)]"
              >
                先逛逛广场
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}