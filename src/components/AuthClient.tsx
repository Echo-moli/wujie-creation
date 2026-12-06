"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { OAuthBrandIcon } from "@/components/OAuthBrandIcon";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { loadLocalSet } from "@/lib/utils";
import type { AuthMeResponse, OAuthProviderStatus } from "@/types/user";

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";

const OAUTH_ERROR_TEXT: Record<string, string> = {
  oauth_cancelled: "已取消第三方授权登录",
  oauth_state_expired: "登录状态已过期，请重新点击授权按钮",
  oauth_state_mismatch: "授权校验未通过，请重试",
  oauth_exchange_failed: "第三方平台授权换取失败，请稍后重试",
  provider_not_configured: "该第三方平台暂未启用",
  service_unavailable: "登录服务暂未就绪，请稍后再试",
};

export function AuthClient({
  providers,
}: {
  providers: OAuthProviderStatus[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, applyAuthResponse } = useAuth();

  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const nextPath = (() => {
    const raw = searchParams.get("next") || "/profile";
    return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/profile";
  })();
  const urlErrorCode = searchParams.get("error") || "";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(OAUTH_ERROR_TEXT[urlErrorCode] || "");

  useEffect(() => {
    if (user) {
      router.replace(nextPath);
    }
  }, [user, nextPath, router]);

  const enabledProviders = providers.filter((p) => p.enabled);
  const displayProviders = enabledProviders.length > 0 ? enabledProviders : providers;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const likedIds = Array.from(loadLocalSet(LIKES_KEY));
    const bookmarkedIds = Array.from(loadLocalSet(BOOKMARKS_KEY));

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { identifier, password, likedIds, bookmarkedIds }
          : { email, handle, displayName, password, likedIds, bookmarkedIds };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as AuthMeResponse & { error?: string };

      if (!res.ok) {
        setError(data.error || "操作失败，请检查输入内容");
        return;
      }

      applyAuthResponse(data);
      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("网络连接异常，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="账号中心" />

      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_440px]">
        <section className="space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            云端账号同步 · 支持多平台快捷登录
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
            拥有你的创作者主页，跨设备同步配方收藏
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-[var(--dim)]">
            支持邮箱密码注册，也可使用 Google、GitHub、Gitee 码云、微信或 QQ 一键登录。登录后自动生成专属公开名片页，方便附在 GitHub、即刻或小红书主页。
          </p>

          <ul className="space-y-3 pt-2 text-sm text-[var(--text-secondary)]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden />
              <span>
                专属创作者主页链接（
                <code className="font-mono text-xs text-[var(--brand)]">
                  wujie.coolmoli.online/u/你的用户名
                </code>
                ），展示常用 Agent 与主力模型
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden />
              <span>收藏的提示词配方与点赞记录云端持久化，换设备登录不丢失</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden />
              <span>个人主页支持自由绑定或解绑多个国内外登录平台，统一归属同一账号</span>
            </li>
          </ul>
        </section>

        <section className="shadow-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          {/* OAuth Quick Sign-In */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">第三方快捷登录</span>
              {enabledProviders.length === 0 ? (
                <span className="text-[11px] text-[var(--dim)]">密钥接入后即自动点亮</span>
              ) : null}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {displayProviders.map((p) =>
                p.enabled ? (
                  <a
                    key={p.id}
                    href={`/api/auth/oauth/${p.id}?next=${encodeURIComponent(nextPath)}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition-all hover:border-[var(--brand)] hover:bg-[var(--surface)]"
                  >
                    <OAuthBrandIcon provider={p.id} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{p.shortLabel}</span>
                  </a>
                ) : (
                  <button
                    key={p.id}
                    type="button"
                    disabled
                    title={`${p.shortLabel} 登录接口已就绪，待配置密钥后自动开启`}
                    className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/60 px-3 py-2 text-xs font-medium text-[var(--dim)] opacity-70"
                  >
                    <OAuthBrandIcon provider={p.id} className="h-4 w-4 shrink-0 opacity-75" />
                    <span className="truncate">{p.shortLabel}</span>
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[var(--dim)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span>或使用邮箱 / 用户名</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <div className="grid grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg py-2 transition-colors ${
                mode === "login"
                  ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                  : "text-[var(--dim)] hover:text-[var(--text)]"
              }`}
            >
              登录账号
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg py-2 transition-colors ${
                mode === "register"
                  ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                  : "text-[var(--dim)] hover:text-[var(--text)]"
              }`}
            >
              注册新账号
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {mode === "login" ? (
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">邮箱或用户名</span>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com 或 yourhandle"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                  />
                </div>
              </label>
            ) : (
              <>
                <label className="block text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">电子邮箱</span>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="用于登录与找回，不会公开显示"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      用户名（主页路径）
                    </span>
                    <div className="relative mt-1.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--dim)]">
                        @
                      </span>
                      <input
                        type="text"
                        required
                        pattern="[a-z0-9][a-z0-9_\-]{2,23}"
                        value={handle}
                        onChange={(e) =>
                          setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))
                        }
                        placeholder="moli_dev"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-7 pr-3 font-mono text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="block text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">显示昵称</span>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={24}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="例如：阿明"
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                      />
                    </div>
                  </label>
                </div>
              </>
            )}

            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">密码</span>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "login" ? "请输入密码" : "至少 8 位字符"}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-10 text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? "隐藏密码" : "显示密码"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--dim)] hover:text-[var(--text)]"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="hover-shadow-brand inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting
                ? mode === "login"
                  ? "正在登录..."
                  : "正在创建账号..."
                : mode === "login"
                  ? "登录进入主页"
                  : "完成注册"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[var(--dim)]">
              继续即表示同意{" "}
              <Link href="/terms" className="underline hover:text-[var(--text)]">
                用户协议
              </Link>{" "}
              与{" "}
              <Link href="/privacy" className="underline hover:text-[var(--text)]">
                隐私政策
              </Link>
              。
            </p>
          </form>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
