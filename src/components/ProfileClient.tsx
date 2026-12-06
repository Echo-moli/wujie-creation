"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bookmark,
  Bot,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  FileEdit,
  Globe,
  Heart,
  Link2,
  LogOut,
  Plus,
  Save,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { OAuthBrandIcon } from "@/components/OAuthBrandIcon";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { ALL_AGENT_NAMES, ALL_MODEL_NAMES } from "@/data/catalog";
import { deleteLocalDraft, loadLocalDrafts } from "@/lib/repository";
import { TYPE_LABEL } from "@/lib/utils";
import type { OAuthProviderId, OAuthProviderStatus, UserProfile } from "@/types/user";
import type { WorkItem } from "@/types/work";

const AVATAR_COLORS = ["#4F46E5", "#06B6D4", "#0F172A", "#10B981", "#F59E0B", "#EC4899"];
const SITE_ORIGIN = "https://wujie.coolmoli.online";

export function ProfileClient({
  allWorks,
  providers,
}: {
  allWorks: WorkItem[];
  providers: OAuthProviderStatus[];
}) {
  const router = useRouter();
  const { user, loading, likedIds, bookmarkedIds, setUserProfile, logout, toggleInteraction } =
    useAuth();

  const [tab, setTab] = useState<"bookmarks" | "works" | "settings">("bookmarks");
  const [drafts, setDrafts] = useState<WorkItem[]>([]);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarColor, setAvatarColor] = useState("#4F46E5");
  const [website, setWebsite] = useState("");
  const [githubHandle, setGithubHandle] = useState("");
  const [favoriteAgent, setFavoriteAgent] = useState("");
  const [favoriteModel, setFavoriteModel] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [unlinking, setUnlinking] = useState<OAuthProviderId | null>(null);

  useEffect(() => {
    setDrafts(loadLocalDrafts());
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("linked")) {
        setTab("settings");
        setSaveMsg({ kind: "ok", text: "第三方登录平台绑定成功" });
      } else if (sp.get("error") === "oauth_already_bound") {
        setTab("settings");
        setSaveMsg({ kind: "err", text: "该第三方账号已绑定到其他无界造物账号" });
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setBio(user.bio);
    setAvatarColor(user.avatarColor || "#4F46E5");
    setWebsite(user.website);
    setGithubHandle(user.githubHandle);
    setFavoriteAgent(user.favoriteAgent);
    setFavoriteModel(user.favoriteModel);
  }, [user]);

  const bookmarkedWorks = useMemo(
    () => allWorks.filter((w) => bookmarkedIds.has(w.id)),
    [allWorks, bookmarkedIds],
  );

  const publishedWorks = useMemo(() => {
    if (!user) return [];
    const target = `@${user.handle.toLowerCase()}`;
    return allWorks.filter((w) => (w.authorHandle || "").toLowerCase() === target);
  }, [allWorks, user]);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          bio,
          avatarColor,
          website,
          githubHandle,
          favoriteAgent,
          favoriteModel,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok) {
        setSaveMsg({ kind: "err", text: data.error || "保存失败，请稍后重试" });
        return;
      }
      if (data.user) setUserProfile(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setSaveMsg({ kind: "ok", text: "个人资料已保存并同步到公开主页" });
    } catch {
      setSaveMsg({ kind: "err", text: "网络异常，请稍后重试" });
    } finally {
      setSaving(false);
    }
  }

  async function handleUnlink(provider: OAuthProviderId) {
    if (!user) return;
    setUnlinking(provider);
    setSaveMsg(null);
    try {
      const res = await fetch(`/api/auth/oauth/${provider}`, { method: "DELETE" });
      const data = (await res.json()) as { linkedProviders?: OAuthProviderId[]; error?: string };
      if (!res.ok) {
        setSaveMsg({ kind: "err", text: data.error || "解绑失败" });
        return;
      }
      setUserProfile({ ...user, linkedProviders: data.linkedProviders ?? [] });
      setSaveMsg({ kind: "ok", text: "已解除该第三方平台绑定" });
    } catch {
      setSaveMsg({ kind: "err", text: "网络异常，请稍后重试" });
    } finally {
      setUnlinking(null);
    }
  }

  async function copyPublicUrl() {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(`${SITE_ORIGIN}/u/${user.handle}`);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
        <SubPageHeader badge="个人主页" />
        <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-16">
          <div className="h-10 w-44 animate-pulse rounded-xl bg-[var(--surface-alt)]" />
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
        <SubPageHeader badge="个人主页" />
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="shadow-card w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
            <h1 className="text-xl font-bold text-[var(--text)]">登录后查看个人主页</h1>
            <p className="mt-2 text-sm text-[var(--dim)]">
              同步你的收藏配方、管理作品草稿，并开启你的公开创作者名片页。
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login?next=/profile"
                className="hover-shadow-brand rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                前往登录
              </Link>
              <Link
                href="/login?mode=register&next=/profile"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-alt)]"
              >
                注册账号
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const initial = (user.displayName || user.handle).slice(0, 1).toUpperCase();
  const publicPath = `/u/${encodeURIComponent(user.handle)}`;
  const displayEmail = user.email.endsWith("@oauth.wujie.local")
    ? "第三方平台快捷账号"
    : user.email;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="个人主页" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-16">
        {/* Profile Hero Card */}
        <section className="shadow-card overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div
            className="h-24 w-full"
            style={{
              background: `linear-gradient(120deg, ${user.avatarColor || "#4F46E5"}28, rgba(6,182,212,0.16), transparent)`,
            }}
          />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                {user.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="h-20 w-20 shrink-0 rounded-2xl border-4 border-[var(--surface)] object-cover shadow-md"
                  />
                ) : (
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-[var(--surface)] text-2xl font-extrabold text-white shadow-md"
                    style={{ backgroundColor: user.avatarColor || "#4F46E5" }}
                  >
                    {initial}
                  </div>
                )}
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)]">
                      {user.displayName}
                    </h1>
                    <span className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-mono text-xs text-[var(--dim)]">
                      @{user.handle}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--dim)]">{displayEmail}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyPublicUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                >
                  {copiedUrl ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedUrl ? "已复制主页链接" : "复制名片链接"}
                </button>
                <Link
                  href={publicPath}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--brand)]"
                >
                  公开名片
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    router.push("/");
                    router.refresh();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  退出
                </button>
              </div>
            </div>

            {user.bio ? (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {user.bio}
              </p>
            ) : (
              <p className="mt-4 text-xs text-[var(--dim)]">
                还没有填写简介，去「资料与账号设置」补充你的技术栈和个人主页链接吧。
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              {user.favoriteAgent ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 font-semibold text-[var(--accent-ink)]">
                  <Bot className="h-3.5 w-3.5 opacity-80" />
                  常用工具：{user.favoriteAgent}
                </span>
              ) : null}
              {user.favoriteModel ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                  <Cpu className="h-3.5 w-3.5 text-[var(--dim)]" />
                  主力模型：{user.favoriteModel}
                </span>
              ) : null}
              {user.website ? (
                <a
                  href={user.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-medium text-[var(--brand)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {user.website.replace(/^https?:\/\//, "")}
                </a>
              ) : null}
              {user.githubHandle ? (
                <a
                  href={`https://github.com/${encodeURIComponent(user.githubHandle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  github.com/{user.githubHandle}
                </a>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-4 text-center sm:max-w-md sm:text-left">
              <div>
                <div className="font-mono text-xl font-bold text-[var(--text)]">
                  {bookmarkedWorks.length}
                </div>
                <div className="text-[11px] text-[var(--dim)]">云端收藏配方</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-[var(--text)]">
                  {likedIds.size}
                </div>
                <div className="text-[11px] text-[var(--dim)]">点赞作品</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-[var(--text)]">
                  {publishedWorks.length + drafts.length}
                </div>
                <div className="text-[11px] text-[var(--dim)]">作品与草稿</div>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("bookmarks")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "bookmarks"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            云端收藏（{bookmarkedWorks.length}）
          </button>
          <button
            type="button"
            onClick={() => setTab("works")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "works"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
            }`}
          >
            <FileEdit className="h-3.5 w-3.5" />
            我的作品与草稿（{publishedWorks.length + drafts.length}）
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "settings"
                ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            资料与账号设置
          </button>
        </div>

        {/* Tab 1: Bookmarks */}
        {tab === "bookmarks" ? (
          <section className="shadow-card mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            {bookmarkedWorks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-10 text-center">
                <p className="text-sm font-medium text-[var(--dim)]">
                  还没有收藏任何作品配方。去广场逛逛，遇到顺手的工具点一下收藏就会同步到这里。
                </p>
                <Link
                  href="/explore"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)]"
                >
                  去作品广场逛逛
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {bookmarkedWorks.map((work) => (
                  <div
                    key={work.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 transition-colors hover:border-[var(--brand)] hover:bg-[var(--surface)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-semibold text-[var(--text)]">
                          {work.tools[0]} · {work.model}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleInteraction(work.id, "bookmark")}
                          className="text-xs text-[var(--dim)] hover:text-rose-500"
                        >
                          取消收藏
                        </button>
                      </div>
                      <Link
                        href={`/work/${work.slug}`}
                        className="mt-2.5 block text-base font-bold text-[var(--text)] hover:text-[var(--brand)]"
                      >
                        {work.title}
                      </Link>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                        {work.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                      <span className="inline-flex items-center gap-1 text-[var(--dim)]">
                        <Heart className="h-3.5 w-3.5" />
                        {likedIds.has(work.id) ? "已点赞" : TYPE_LABEL[work.type]}
                      </span>
                      <Link
                        href={`/work/${work.slug}`}
                        className="font-semibold text-[var(--brand)] hover:underline"
                      >
                        在线试玩与配方 →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* Tab 2: Works & Drafts */}
        {tab === "works" ? (
          <section className="shadow-card mt-4 space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--text)]">已收录作品与本地草稿</h2>
                <p className="mt-0.5 text-xs text-[var(--dim)]">
                  投稿审核通过并关联 @{user.handle} 后，作品会自动出现在你的公开创作者主页。
                </p>
              </div>
              <Link
                href="/submit"
                className="hover-shadow-brand inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)]"
              >
                <Plus className="h-3.5 w-3.5" />
                提交新作品
              </Link>
            </div>

            {publishedWorks.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {publishedWorks.map((work) => (
                  <Link
                    key={work.id}
                    href={`/work/${work.slug}`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 transition-colors hover:border-[var(--brand)]"
                  >
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      已上线收录
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--text)]">{work.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{work.summary}</p>
                  </Link>
                ))}
              </div>
            ) : null}

            {drafts.length > 0 ? (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dim)]">
                  本机待投稿草稿
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {drafts.map((draft) => (
                    <div
                      key={draft.slug}
                      className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-semibold text-[var(--text)]">
                            {TYPE_LABEL[draft.type]}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteLocalDraft(draft.slug);
                              setDrafts((prev) => prev.filter((d) => d.slug !== draft.slug));
                            }}
                            aria-label="删除草稿"
                            className="rounded p-1 text-[var(--dim)] hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <h4 className="mt-2 text-sm font-bold text-[var(--text)]">{draft.title}</h4>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{draft.summary}</p>
                      </div>
                      <Link
                        href={`/preview/draft?slug=${encodeURIComponent(draft.slug)}`}
                        className="mt-3 inline-block text-xs font-semibold text-[var(--brand)] hover:underline"
                      >
                        继续预览与投稿 →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ) : publishedWorks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-10 text-center text-sm text-[var(--dim)]">
                暂无已收录作品或本地草稿，点击右上角「提交新作品」开始整理你的第一个 AI 配方。
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Tab 3: Profile Settings & Third-party OAuth Bindings */}
        {tab === "settings" ? (
          <div className="mt-4 space-y-5">
            <section className="shadow-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <Link2 className="h-4 w-4 text-[var(--brand)]" />
                第三方平台账号绑定
              </div>
              <p className="mt-1 text-xs text-[var(--dim)]">
                绑定多个平台后，使用任意已绑定平台均可直接登录当前账号。
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {providers.map((p) => {
                  const isLinked = user.linkedProviders.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <OAuthBrandIcon provider={p.id} className="h-4 w-4 shrink-0" />
                        <div>
                          <div className="font-semibold text-[var(--text)]">{p.shortLabel}</div>
                          <div className="text-[11px] text-[var(--dim)]">
                            {isLinked ? "已绑定" : p.enabled ? "未绑定" : "待开启"}
                          </div>
                        </div>
                      </div>

                      {isLinked ? (
                        <button
                          type="button"
                          disabled={unlinking === p.id}
                          onClick={() => handleUnlink(p.id)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          {unlinking === p.id ? "解绑中..." : "解绑"}
                        </button>
                      ) : p.enabled ? (
                        <a
                          href={`/api/auth/oauth/${p.id}?mode=link&next=/profile`}
                          className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                        >
                          去绑定
                        </a>
                      ) : (
                        <span className="rounded-lg border border-dashed border-[var(--border)] px-2 py-1 text-[11px] text-[var(--dim)]">
                          未开启
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="shadow-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">显示昵称</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={24}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    />
                  </label>

                  <div className="text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">头像主题色</span>
                    <div className="mt-2 flex items-center gap-2.5">
                      {AVATAR_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setAvatarColor(c)}
                          aria-label={`选择颜色 ${c}`}
                          className={`h-7 w-7 rounded-full transition-transform ${
                            avatarColor === c
                              ? "scale-110 ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--surface)]"
                              : "opacity-80 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <label className="block text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    个人简介（最多 160 字，展示在公开创作者名片）
                  </span>
                  <textarea
                    rows={3}
                    maxLength={160}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="介绍一下你平时用 AI 做什么方向的作品，例如独立工具、效率网页或小程序..."
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">常用 Agent 工具</span>
                    <select
                      value={favoriteAgent}
                      onChange={(e) => setFavoriteAgent(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    >
                      <option value="">暂不展示</option>
                      {ALL_AGENT_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">主力大模型</span>
                    <select
                      value={favoriteModel}
                      onChange={(e) => setFavoriteModel(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    >
                      <option value="">暂不展示</option>
                      {ALL_MODEL_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">个人主页 / 博客链接</span>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://your-site.com"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">GitHub 用户名</span>
                    <input
                      type="text"
                      value={githubHandle}
                      onChange={(e) => setGithubHandle(e.target.value)}
                      placeholder="例如：Echo-moli"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 font-mono text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <h3 className="text-xs font-bold text-[var(--text)]">
                    {user.hasPassword
                      ? "修改登录密码（留空则不修改）"
                      : "设置登录密码（可选，设置后也可使用用户名 + 密码登录）"}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {user.hasPassword ? (
                      <label className="block text-xs">
                        <span className="font-medium text-[var(--dim)]">当前密码</span>
                        <input
                          type="password"
                          autoComplete="current-password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                        />
                      </label>
                    ) : null}
                    <label className="block text-xs">
                      <span className="font-medium text-[var(--dim)]">新密码（至少 8 位）</span>
                      <input
                        type="password"
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                      />
                    </label>
                  </div>
                </div>

                {saveMsg ? (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                      saveMsg.kind === "ok"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                    }`}
                  >
                    {saveMsg.text}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={saving}
                  className="hover-shadow-brand inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "保存中..." : "保存个人资料"}
                </button>
              </form>
            </section>
          </div>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
