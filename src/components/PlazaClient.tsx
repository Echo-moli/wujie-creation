"use client";

import Image from "next/image";
import Link from "next/link";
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

export function PlazaClient({ works }: { works: WorkItem[] }) {
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [modelFilter, setModelFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<WorkType | "all">("all");
  const [sceneFilter, setSceneFilter] = useState<SceneCategory | "all">("all");
  const [sort, setSort] = useState<"new" | "hot">("new");
  const [query, setQuery] = useState("");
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

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-white/10 p-0.5 shadow-sm">
              <Image
                src="/icon.webp"
                alt="无界造物 WUJIE"
                width={32}
                height={32}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            <div className="leading-tight">
              <div className="text-base font-black tracking-tight">无界造物</div>
              <div className="hidden text-[11px] text-[var(--dim)] sm:block">
                AI 作品体验与复现配方
              </div>
            </div>
          </Link>

          <div className="relative hidden max-w-md flex-1 md:block">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜作品、Agent（如 Trae）、模型（如 GLM-5.3 / Kimi-K3）…"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--dim)]/75 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]/60 sm:text-sm"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden />
              <span>我的</span>
            </Link>

            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-transform active:scale-95 sm:text-sm"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Plus className="h-4 w-4" aria-hidden />
              投稿
            </Link>
          </div>
        </div>

        <div ref={filterBarRef} className="relative border-t border-[var(--border)]/60">
          <div className="mx-auto max-w-6xl px-4 py-2.5">
            <div className="relative mb-2.5 md:hidden">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜作品、Agent 或模型…"
                className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "agent" ? null : "agent")}
                  aria-expanded={openMenu === "agent"}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                  style={
                    agentFilter !== "all" || openMenu === "agent"
                      ? { borderColor: "var(--accent)", background: "rgba(184, 241, 53, 0.14)", color: "var(--accent)" }
                      : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }
                  }
                >
                  <Bot className="h-3.5 w-3.5" aria-hidden />
                  <span>Agent：{agentFilter === "all" ? "全部" : agentFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "model" ? null : "model")}
                  aria-expanded={openMenu === "model"}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                  style={
                    modelFilter !== "all" || openMenu === "model"
                      ? { borderColor: "var(--accent)", background: "rgba(184, 241, 53, 0.14)", color: "var(--accent)" }
                      : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }
                  }
                >
                  <Cpu className="h-3.5 w-3.5" aria-hidden />
                  <span>模型：{modelFilter === "all" ? "全部" : modelFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "type" ? null : "type")}
                  aria-expanded={openMenu === "type"}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                  style={
                    typeFilter !== "all" || openMenu === "type"
                      ? { borderColor: "var(--coral)", background: "rgba(255, 107, 74, 0.14)", color: "var(--coral)" }
                      : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--dim)" }
                  }
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden />
                  <span>形态：{typeFilter === "all" ? "全部" : TYPE_LABEL[typeFilter]}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "scene" ? null : "scene")}
                  aria-expanded={openMenu === "scene"}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
                  style={
                    sceneFilter !== "all" || openMenu === "scene"
                      ? { borderColor: "var(--coral)", background: "rgba(255, 107, 74, 0.14)", color: "var(--coral)" }
                      : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--dim)" }
                  }
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
                  <span>场景：{sceneFilter === "all" ? "全部" : sceneFilter}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
                </button>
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

            {hasActiveFilters ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[var(--dim)]">已选：</span>
                {agentFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setAgentFilter("all")}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-bold text-[var(--accent)]"
                  >
                    Agent: {agentFilter}
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
                {modelFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setModelFilter("all")}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-bold text-[var(--accent)]"
                  >
                    模型: {modelFilter}
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
                {typeFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setTypeFilter("all")}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--coral)]/15 px-2.5 py-0.5 font-bold text-[var(--coral)]"
                  >
                    {TYPE_LABEL[typeFilter]}
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
                {sceneFilter !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setSceneFilter("all")}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--coral)]/15 px-2.5 py-0.5 font-bold text-[var(--coral)]"
                  >
                    {sceneFilter}
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="ml-1 text-[var(--dim)] underline hover:text-[var(--text)]"
                >
                  清空全部
                </button>
              </div>
            ) : null}
          </div>

          {openMenu ? (
            <div className="border-t border-[var(--border)] bg-[var(--surface)]/98 shadow-2xl backdrop-blur-xl">
              <div className="mx-auto max-h-[65vh] max-w-6xl overflow-y-auto px-4 py-4">
                {openMenu === "agent" ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[var(--dim)]">
                        选择 AI 编程工具 / Agent（平级全面收纳）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAgentFilter("all");
                          setOpenMenu(null);
                        }}
                        className="rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
                      >
                        查看全部 Agent
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {AGENT_GROUPS.map((grp) => (
                        <div key={grp.group} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5">
                          <div className="text-xs font-extrabold text-[var(--accent)]">{grp.group}</div>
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
                                  className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                                  style={
                                    active
                                      ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                                      : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }
                                  }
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
                      <span className="text-xs font-extrabold text-[var(--dim)]">
                        选择具体大模型（2026 国产主力 + 海外旗舰）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setModelFilter("all");
                          setOpenMenu(null);
                        }}
                        className="rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
                      >
                        查看全部模型
                      </button>
                    </div>

                    <div>
                      <div className="mb-2.5 text-xs font-black tracking-wide text-[var(--accent)]">
                        国产大模型
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {domesticModels.map((grp) => (
                          <div key={grp.vendor} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
                            <div className="text-xs font-extrabold text-[var(--text)]">{grp.vendor}</div>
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
                                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                                    style={
                                      active
                                        ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                                        : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }
                                    }
                                  >
                                    <span>{m.name}</span>
                                    {m.vision ? <Eye className="h-3 w-3 opacity-60" aria-label="支持视觉" /> : null}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2.5 text-xs font-black tracking-wide text-[var(--dim)]">
                        海外大模型
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {globalModels.map((grp) => (
                          <div key={grp.vendor} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
                            <div className="text-xs font-extrabold text-[var(--text)]">{grp.vendor}</div>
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
                                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                                    style={
                                      active
                                        ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                                        : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }
                                    }
                                  >
                                    {m.name}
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
                      className="rounded-full border px-3.5 py-1.5 text-xs font-bold"
                      style={
                        typeFilter === "all"
                          ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                          : { borderColor: "var(--border)", color: "var(--text)" }
                      }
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
                        className="rounded-full border px-3.5 py-1.5 text-xs font-bold"
                        style={
                          typeFilter === opt.key
                            ? { borderColor: "var(--coral)", background: "var(--coral)", color: "#131503" }
                            : { borderColor: "var(--border)", color: "var(--text)" }
                        }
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
                      className="rounded-full border px-3.5 py-1.5 text-xs font-bold"
                      style={
                        sceneFilter === "all"
                          ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                          : { borderColor: "var(--border)", color: "var(--text)" }
                      }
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
                        className="rounded-full border px-3.5 py-1.5 text-xs font-bold"
                        style={
                          sceneFilter === s
                            ? { borderColor: "var(--coral)", background: "var(--coral)", color: "#131503" }
                            : { borderColor: "var(--border)", color: "var(--text)" }
                        }
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-16">
        {allWorks.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/70 px-6 py-16 text-center">
            <Sparkles className="mx-auto h-11 w-11 text-[var(--accent)]" aria-hidden />
            <h2 className="mt-4 text-2xl font-black tracking-tight">
              第一批真实作品正在路上 ✨
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
              按 <strong className="text-[var(--text)]">Agent</strong> 与{" "}
              <strong className="text-[var(--text)]">具体模型</strong> 平级分类收录真实可玩的 AI 作品。
              不需要懂代码——把聊天记录贴进投稿工坊，30 秒就能自动生成漂亮的作品展示页。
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
            <p className="mt-1 text-sm text-[var(--dim)]">试试清空搜索词，或切换其他 Agent 和模型。</p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 rounded-full bg-[var(--surface-alt)] px-5 py-2 text-sm font-bold text-[var(--text)] hover:bg-[var(--border)]"
            >
              重置全部筛选
            </button>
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