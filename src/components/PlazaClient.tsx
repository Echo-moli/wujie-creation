"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Clock, Flame, Plus, Search, Sparkles } from "lucide-react";
import { WorkCard } from "@/components/WorkCard";
import { loadLocalDrafts } from "@/lib/repository";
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
  "all",
  "Cursor",
  "Lovable",
  "Bolt.new",
  "Claude Code",
  "v0",
  "Expo",
];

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
  const [sort, setSort] = useState<"hot" | "new">("hot");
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

  const combinedWorks = useMemo(() => {
    const existingSlugs = new Set(works.map((w) => w.slug));
    const uniqueDrafts = localDrafts.filter((d) => !existingSlugs.has(d.slug));
    return [...uniqueDrafts, ...works];
  }, [works, localDrafts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = combinedWorks.filter((w) => {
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
      if (a.isLocalDraft && !b.isLocalDraft) return -1;
      if (!a.isLocalDraft && b.isLocalDraft) return 1;
      if (sort === "hot") return b.likes + b.bookmarks * 2 - (a.likes + a.bookmarks * 2);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [combinedWorks, typeFilter, toolFilter, sceneFilter, sort, query]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Image
              src="/icon.webp"
              alt="无界造物 WUJIE"
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl border border-[var(--border)] object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight sm:text-lg">
                  无界造物 WUJIE
                </h1>
                <span className="hidden rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] sm:inline-block">
                  v2.0
                </span>
              </div>
              <p className="hidden text-xs text-[var(--dim)] sm:block">
                AI 编程作品上手体验 · 可抄作业的 Prompt 实战配方库
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜作品、工具或场景…"
                className="w-52 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-9 pr-3 text-xs text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden />
              <span className="hidden sm:inline">收藏夹</span>
              {bookmarked.size + localDrafts.length > 0 ? (
                <span className="rounded-full bg-[var(--surface-alt)] px-1.5 py-0.2 text-[10px] text-[var(--accent)]">
                  {bookmarked.size + localDrafts.length}
                </span>
              ) : null}
            </Link>

            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              AI 提炼投稿
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] via-[var(--surface)] to-[#1c2314] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                <Sparkles className="h-3 w-3" aria-hidden />
                零算力轻资产 · 上手即玩 · 变量填空抄作业
              </div>
              <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                点开就能玩，右侧直接抄 Prompt 配方
              </h2>
              <p className="text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                覆盖 Web、微信小程序、移动 App 与浏览器插件。每件作品都附带分步 Prompt、{"{{变量}}"} 模板与规则文件，也可粘贴聊天记录一键提炼你的配方。
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-3.5 py-2">
                <div className="text-base font-black text-[var(--accent)]">{combinedWorks.length}</div>
                <div className="text-[11px] text-[var(--dim)]">可试玩配方</div>
              </div>
              <Link
                href="/submit"
                className="flex flex-col justify-center rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3.5 py-2 hover:bg-[var(--accent)]/20"
              >
                <div className="font-black text-[var(--accent)]">粘贴对话 → 提炼配方</div>
                <div className="text-[11px] text-[var(--dim)]">零 Key 也可立即体验</div>
              </Link>
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]/70 p-4">
          <div className="relative md:hidden">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜作品、工具或场景…"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-9 pr-3 text-xs text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {TYPE_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setTypeFilter(f.key)}
                  className="shrink-0 rounded-full px-3 py-1 text-xs font-bold transition-colors"
                  style={
                    typeFilter === f.key
                      ? { background: "var(--accent)", color: "var(--accent-ink)" }
                      : { background: "var(--bg)", color: "var(--dim)" }
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSort("hot")}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold"
                style={
                  sort === "hot"
                    ? { background: "var(--surface-alt)", color: "var(--accent)" }
                    : { color: "var(--dim)" }
                }
              >
                <Flame className="h-3 w-3" />
                热门
              </button>
              <button
                type="button"
                onClick={() => setSort("new")}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold"
                style={
                  sort === "new"
                    ? { background: "var(--surface-alt)", color: "var(--accent)" }
                    : { color: "var(--dim)" }
                }
              >
                <Clock className="h-3 w-3" />
                最新
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-bold text-[var(--dim)]">工具：</span>
            {TOOL_FILTERS.map((tool) => (
              <button
                key={tool}
                type="button"
                onClick={() => setToolFilter(tool)}
                className="rounded-md border px-2 py-0.5 font-bold transition-colors"
                style={
                  toolFilter === tool
                    ? { borderColor: "var(--accent)", color: "var(--accent)", background: "rgba(184,241,53,0.1)" }
                    : { borderColor: "var(--border)", color: "var(--dim)", background: "transparent" }
                }
              >
                {tool === "all" ? "全部工具" : tool}
              </button>
            ))}

            <span className="ml-2 font-bold text-[var(--dim)]">场景：</span>
            {SCENE_FILTERS.map((scene) => (
              <button
                key={scene}
                type="button"
                onClick={() => setSceneFilter(scene)}
                className="rounded-md border px-2 py-0.5 font-bold transition-colors"
                style={
                  sceneFilter === scene
                    ? { borderColor: "var(--accent)", color: "var(--accent)", background: "rgba(184,241,53,0.1)" }
                    : { borderColor: "var(--border)", color: "var(--dim)", background: "transparent" }
                }
              >
                {scene === "all" ? "全部场景" : scene}
              </button>
            ))}
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/40 py-14 text-center">
            <p className="text-sm font-bold text-[var(--text)]">没有匹配的作品配方</p>
            <p className="mt-1 text-xs text-[var(--dim)]">试试重置筛选条件，或直接去投稿工坊发布第一个。</p>
            <button
              type="button"
              onClick={() => {
                setTypeFilter("all");
                setToolFilter("all");
                setSceneFilter("all");
                setQuery("");
              }}
              className="mt-4 rounded-full bg-[var(--surface-alt)] px-4 py-1.5 text-xs font-bold text-[var(--accent)]"
            >
              重置全部筛选
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((work) => (
              <WorkCard
                key={`${work.isLocalDraft ? "draft-" : ""}${work.slug}`}
                work={work}
                liked={liked.has(work.id)}
                bookmarked={bookmarked.has(work.id)}
                onToggleLike={toggleLike}
                onToggleBookmark={toggleBookmark}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}