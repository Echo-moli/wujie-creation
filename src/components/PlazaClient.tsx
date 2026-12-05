"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Bot,
  ChevronDown,
  Clock,
  Cpu,
  Eye,
  Flame,
  LayoutGrid,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { BrandLogo, SiteFooter } from "@/components/SiteChrome";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WorkCard } from "@/components/WorkCard";
import {
  AGENT_GROUPS,
  MODEL_GROUPS,
  SCENE_OPTIONS,
  WORK_TYPE_OPTIONS,
} from "@/data/catalog";
import { loadLocalDrafts } from "@/lib/repository";
import { loadLocalSet, saveLocalSet, TYPE_LABEL } from "@/lib/utils";
import type { SceneCategory, WorkItem, WorkType } from "@/types/work";

type OpenMenu = "agent" | "model" | "type" | "scene" | null;

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";
const VALID_TYPES = new Set<string>(WORK_TYPE_OPTIONS.map((o) => o.key));
const VALID_SCENES = new Set<string>(SCENE_OPTIONS);

export function PlazaClient({ works }: { works: WorkItem[] }) {
  const searchParams = useSearchParams();
  const initialAgent = searchParams.get("agent")?.trim() || "all";
  const initialModel = searchParams.get("model")?.trim() || "all";
  const rawType = searchParams.get("type")?.trim() || "";
  const initialType: WorkType | "all" = VALID_TYPES.has(rawType) ? (rawType as WorkType) : "all";
  const rawScene = searchParams.get("scene")?.trim() || "";
  const initialScene: SceneCategory | "all" = VALID_SCENES.has(rawScene)
    ? (rawScene as SceneCategory)
    : "all";
  const initialQuery = searchParams.get("q") || "";

  const [agentFilter, setAgentFilter] = useState<string>(initialAgent);
  const [modelFilter, setModelFilter] = useState<string>(initialModel);
  const [typeFilter, setTypeFilter] = useState<WorkType | "all">(initialType);
  const [sceneFilter, setSceneFilter] = useState<SceneCategory | "all">(initialScene);
  const [sort, setSort] = useState<"new" | "hot">("new");
  const [query, setQuery] = useState(initialQuery);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());
  const [localDrafts, setLocalDrafts] = useState<WorkItem[]>([]);
  const filterBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLiked(loadLocalSet(LIKES_KEY));
    setBookmarked(loadLocalSet(BOOKMARKS_KEY));
    setLocalDrafts(loadLocalDrafts());
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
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
      if (agentFilter !== "all" && !w.tools.some((t) => t.toLowerCase() === agentFilter.toLowerCase())) {
        return false;
      }
      if (modelFilter !== "all" && !w.model.toLowerCase().includes(modelFilter.toLowerCase())) {
        return false;
      }
      if (typeFilter !== "all" && w.type !== typeFilter) return false;
      if (sceneFilter !== "all" && w.scene !== sceneFilter) return false;
      if (q) {
        const hay = `${w.title} ${w.summary} ${w.author} ${w.tools.join(" ")} ${w.model} ${w.scene}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "hot") return b.likes + b.bookmarks * 2 - (a.likes + a.bookmarks * 2);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allWorks, agentFilter, modelFilter, typeFilter, sceneFilter, sort, query]);

  const hasActiveFilters =
    agentFilter !== "all" ||
    modelFilter !== "all" ||
    typeFilter !== "all" ||
    sceneFilter !== "all" ||
    query.trim() !== "";

  function resetAllFilters() {
    setAgentFilter("all");
    setModelFilter("all");
    setTypeFilter("all");
    setSceneFilter("all");
    setQuery("");
    setOpenMenu(null);
  }

  const domesticModels = MODEL_GROUPS.filter((g) => g.region === "domestic");
  const globalModels = MODEL_GROUPS.filter((g) => g.region === "global");
  const activeSummaryLabel = [
    agentFilter !== "all" ? agentFilter : null,
    modelFilter !== "all" ? modelFilter : null,
    typeFilter !== "all" ? TYPE_LABEL[typeFilter] : null,
    sceneFilter !== "all" ? sceneFilter : null,
    query.trim() ? `“${query.trim()}”` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top Navigation */}
      <header
        className="sticky top-0 z-40 border-b border-[var(--border)] backdrop-blur-xl"
        style={{ background: "var(--surface-glass)" }}
      >
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden h-4 w-px bg-[var(--border)] lg:inline-block" aria-hidden />
            <span className="hidden text-xs font-semibold text-[var(--dim)] lg:inline">
              作品广场
            </span>
          </div>

          <div className="relative hidden max-w-md flex-1 md:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜作品、Agent（如 Trae）、模型（如 GLM-5.3 / Kimi-K3）…"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] py-1.5 pl-9 pr-8 text-sm text-[var(--text)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:focus:ring-[#38BDF8]/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)] sm:text-sm"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              <span>我的</span>
            </Link>

            <Link
              href="/submit"
              className="hover-shadow-brand inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden />
              <span>投稿作品</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 pb-16">
        {/* Mobile search bar */}
        <div className="relative md:hidden">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜作品、Agent 或模型…"
            className="shadow-card w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
          />
        </div>

        {/* Clean Plaza Heading */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text)] sm:text-2xl">
              作品广场
            </h1>
            <p className="mt-1 text-xs text-[var(--dim)] sm:text-sm">
              按 Agent 与具体模型平级筛选真实可玩的 AI 作品，附完整提示词复现步骤。
            </p>
          </div>
          <Link
            href="/"
            className="text-xs font-medium text-[var(--dim)] transition-colors hover:text-[var(--text)]"
          >
            了解无界造物 →
          </Link>
        </div>

        {/* Peer-Level Filter Bar + Segmented Sort */}
        <section ref={filterBarRef} className="relative">
          <div className="shadow-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "agent" ? null : "agent")}
                  aria-expanded={openMenu === "agent"}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    agentFilter !== "all"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : openMenu === "agent"
                        ? "border-[var(--brand)] bg-[var(--surface-alt)] text-[var(--text)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" aria-hidden />
                  <span>Agent：{agentFilter === "all" ? "全部" : agentFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-65" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "model" ? null : "model")}
                  aria-expanded={openMenu === "model"}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    modelFilter !== "all"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : openMenu === "model"
                        ? "border-[var(--brand)] bg-[var(--surface-alt)] text-[var(--text)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <Cpu className="h-3.5 w-3.5" aria-hidden />
                  <span>模型：{modelFilter === "all" ? "全部" : modelFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-65" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "type" ? null : "type")}
                  aria-expanded={openMenu === "type"}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    typeFilter !== "all"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : openMenu === "type"
                        ? "border-[var(--brand)] bg-[var(--surface-alt)] text-[var(--text)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden />
                  <span>形态：{typeFilter === "all" ? "全部" : TYPE_LABEL[typeFilter]}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-65" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "scene" ? null : "scene")}
                  aria-expanded={openMenu === "scene"}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    sceneFilter !== "all"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : openMenu === "scene"
                        ? "border-[var(--brand)] bg-[var(--surface-alt)] text-[var(--text)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
                  <span>场景：{sceneFilter === "all" ? "全部" : sceneFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-65" aria-hidden />
                </button>
              </div>

              <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
                <button
                  type="button"
                  onClick={() => setSort("new")}
                  aria-pressed={sort === "new"}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    sort === "new"
                      ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                      : "text-[var(--dim)] hover:text-[var(--text)]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  最新
                </button>
                <button
                  type="button"
                  onClick={() => setSort("hot")}
                  aria-pressed={sort === "hot"}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    sort === "hot"
                      ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                      : "text-[var(--dim)] hover:text-[var(--text)]"
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden />
                  热门
                </button>
              </div>
            </div>

            {hasActiveFilters ? (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-2.5 text-xs">
                <span className="text-[var(--dim)]">当前筛选：</span>
                {agentFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setAgentFilter("all")}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 font-semibold text-[var(--accent-ink)]"
                  >
                    Agent: {agentFilter}
                    <X className="h-3 w-3 opacity-80" />
                  </button>
                ) : null}
                {modelFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setModelFilter("all")}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 font-semibold text-[var(--accent-ink)]"
                  >
                    模型: {modelFilter}
                    <X className="h-3 w-3 opacity-80" />
                  </button>
                ) : null}
                {typeFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setTypeFilter("all")}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-medium text-[var(--text)]"
                  >
                    {TYPE_LABEL[typeFilter]}
                    <X className="h-3 w-3 opacity-70" />
                  </button>
                ) : null}
                {sceneFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setSceneFilter("all")}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-medium text-[var(--text)]"
                  >
                    {sceneFilter}
                    <X className="h-3 w-3 opacity-70" />
                  </button>
                ) : null}
                {query.trim() ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-medium text-[var(--text)]"
                  >
                    关键词: {query.trim()}
                    <X className="h-3 w-3 opacity-70" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="ml-1 text-[var(--dim)] underline underline-offset-2 hover:text-[var(--text)]"
                >
                  清空全部
                </button>
              </div>
            ) : null}
          </div>

          {/* Popover Menu */}
          {openMenu ? (
            <div className="shadow-card mt-2 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
              <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
                {openMenu === "agent" ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--dim)]">
                        选择 AI 编程工具 / Agent（与模型平级，全面收纳）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAgentFilter("all");
                          setOpenMenu(null);
                        }}
                        className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                      >
                        查看全部 Agent
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {AGENT_GROUPS.map((grp) => (
                        <div
                          key={grp.group}
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[var(--text)]">{grp.group}</span>
                            <span className="text-[11px] text-[var(--dim)]">{grp.items.length}</span>
                          </div>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {grp.items.map((item) => {
                              const active = agentFilter === item.name;
                              return (
                                <button
                                  key={item.name}
                                  type="button"
                                  title={item.tagline}
                                  onClick={() => {
                                    setAgentFilter(active ? "all" : item.name);
                                    setOpenMenu(null);
                                  }}
                                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                    active
                                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)] hover:text-[var(--text)]"
                                  }`}
                                >
                                  {item.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {openMenu === "model" ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--dim)]">
                        选择具体大模型（2026 国产主力 + 海外旗舰）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setModelFilter("all");
                          setOpenMenu(null);
                        }}
                        className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                      >
                        查看全部模型
                      </button>
                    </div>

                    <div>
                      <div className="mb-2.5 flex items-center gap-2">
                        <span className="text-xs font-bold text-[var(--text)]">国产大模型</span>
                        <span className="rounded bg-[var(--surface-alt)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--dim)]">
                          带眼睛图标支持视觉
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {domesticModels.map((grp) => (
                          <div
                            key={grp.vendor}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                          >
                            <div className="text-xs font-bold text-[var(--text)]">{grp.vendor}</div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {grp.items.map((m) => {
                                const active = modelFilter === m.name;
                                return (
                                  <button
                                    key={m.name}
                                    type="button"
                                    title={m.hint}
                                    onClick={() => {
                                      setModelFilter(active ? "all" : m.name);
                                      setOpenMenu(null);
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                      active
                                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)] hover:text-[var(--text)]"
                                    }`}
                                  >
                                    <span>{m.name}</span>
                                    {m.vision ? (
                                      <Eye className="h-3 w-3 opacity-55" aria-label="支持视觉" />
                                    ) : null}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2.5 text-xs font-bold text-[var(--text)]">海外大模型</div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {globalModels.map((grp) => (
                          <div
                            key={grp.vendor}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                          >
                            <div className="text-xs font-bold text-[var(--text)]">{grp.vendor}</div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {grp.items.map((m) => {
                                const active = modelFilter === m.name;
                                return (
                                  <button
                                    key={m.name}
                                    type="button"
                                    title={m.hint}
                                    onClick={() => {
                                      setModelFilter(active ? "all" : m.name);
                                      setOpenMenu(null);
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                      active
                                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)] hover:text-[var(--text)]"
                                    }`}
                                  >
                                    <span>{m.name}</span>
                                    {m.vision ? (
                                      <Eye className="h-3 w-3 opacity-55" aria-label="支持视觉" />
                                    ) : null}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {openMenu === "type" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTypeFilter("all");
                        setOpenMenu(null);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        typeFilter === "all"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)]"
                      }`}
                    >
                      全部形态
                    </button>
                    {WORK_TYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setTypeFilter(opt.key);
                          setOpenMenu(null);
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          typeFilter === opt.key
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : null}

                {openMenu === "scene" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSceneFilter("all");
                        setOpenMenu(null);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        sceneFilter === "all"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)]"
                      }`}
                    >
                      全部场景
                    </button>
                    {SCENE_OPTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setSceneFilter(s);
                          setOpenMenu(null);
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          sceneFilter === s
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        {/* Works Grid or Empty States */}
        <section aria-label="作品列表">
          {filtered.length > 0 ? (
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
          ) : hasActiveFilters ? (
            <div className="shadow-card rounded-[var(--radius)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
                <Search className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-base font-bold text-[var(--text)]">
                暂时还没有「{activeSummaryLabel}」相关的已上架作品
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--dim)]">
                你可以切换其他 Agent 或模型看看，或者成为第一个分享这个组合作品的创作者。
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  href="/submit"
                  className="hover-shadow-brand inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  投稿这个组合的作品
                </Link>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                >
                  重置全部筛选
                </button>
              </div>
            </div>
          ) : (
            <div className="shadow-card rounded-[var(--radius)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--brand)]">
                <Sparkles className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 text-lg font-bold tracking-tight text-[var(--text)]">
                第一批真实作品正在征集中
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
                我们坚持不放虚构的演示数据，每一件上架作品都经过审核并附带真实可玩的入口与完整复现步骤。如果你刚好用 AI 做了一个好玩的小东西，欢迎来占领广场第一排。
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  href="/submit"
                  className="hover-shadow-brand inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  投稿我的第一个作品
                </Link>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)]"
                >
                  查看我的本地草稿
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
