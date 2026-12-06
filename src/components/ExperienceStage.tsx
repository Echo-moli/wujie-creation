"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  Monitor,
  Puzzle,
  QrCode,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { isSafeHttpUrl } from "@/lib/validation";
import type { WorkItem } from "@/types/work";

export function ExperienceStage({
  work,
  onLikeFromReturn,
  nextSlug,
}: {
  work: WorkItem;
  onLikeFromReturn: () => void;
  nextSlug?: string;
}) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">(
    work.type === "app" ? "mobile" : "desktop",
  );
  const [reloadNonce, setReloadNonce] = useState(0);
  const [forceEmbed, setForceEmbed] = useState(false);
  const [copiedWx, setCopiedWx] = useState(false);
  const [wxReturnPrompt, setWxReturnPrompt] = useState(false);
  const [waitingWxReturn, setWaitingWxReturn] = useState(false);
  const [visitorOs, setVisitorOs] = useState<"ios" | "android" | "desktop">("desktop");
  const [isWeChatBrowser, setIsWeChatBrowser] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setVisitorOs("ios");
    else if (/android/.test(ua)) setVisitorOs("android");
    else setVisitorOs("desktop");
    setIsWeChatBrowser(/micromessenger/.test(ua));
  }, []);

  useEffect(() => {
    if (!waitingWxReturn) return;
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setWxReturnPrompt(true);
        setWaitingWxReturn(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [waitingWxReturn]);

  async function handleWeChatLaunch() {
    const cmd = work.links.wxCommand ?? "";
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedWx(true);
      setTimeout(() => setCopiedWx(false), 5000);
    } catch {}
    setWaitingWxReturn(true);
    window.location.href = "weixin://";
  }

  async function handleCopyWxOnly() {
    const cmd = work.links.wxCommand ?? "";
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedWx(true);
      setTimeout(() => setCopiedWx(false), 3000);
    } catch {}
  }

  const rawEmbedUrl = work.links.liveUrl || work.links.demoUrl;
  const embedUrl = isSafeHttpUrl(rawEmbedUrl) ? rawEmbedUrl : undefined;
  const isFirstPartyApp = Boolean(
    embedUrl && embedUrl.startsWith("https://wujie.coolmoli.online/apps/"),
  );
  const safeWxQrUrl = isSafeHttpUrl(work.links.wxQrUrl) ? work.links.wxQrUrl : undefined;
  const safeIosUrl = isSafeHttpUrl(work.links.iosUrl) ? work.links.iosUrl : undefined;
  const safeAndroidUrl = isSafeHttpUrl(work.links.androidUrl) ? work.links.androidUrl : undefined;
  const safeStoreUrl = isSafeHttpUrl(work.links.storeUrl) ? work.links.storeUrl : undefined;
  const safeCoverUrl =
    work.coverUrl && (work.coverUrl.startsWith("/") || isSafeHttpUrl(work.coverUrl))
      ? work.coverUrl
      : undefined;

  const canEmbedInline = Boolean(embedUrl) && (work.health?.embeddable !== false || forceEmbed);
  const showHealthWarning =
    work.health && (work.health.status === "degraded" || work.health.status === "expired");

  return (
    <section className="shadow-card flex h-full flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
            返回广场
          </Link>

          {isFirstPartyApp ? (
            <span className="hidden items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              本站运行 · 数据仅存于浏览器本地
            </span>
          ) : (
            <span className="hidden items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300 sm:inline-flex">
              <ShieldAlert className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
              第三方外部页面，请勿输入账号密码或敏感隐私信息
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {embedUrl ? (
            <>
              {canEmbedInline ? (
                <>
                  <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewport("desktop")}
                      aria-label="桌面视图"
                      className={`rounded-md p-1.5 text-xs transition-colors ${
                        viewport === "desktop"
                          ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                          : "text-[var(--dim)] hover:text-[var(--text)]"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewport("mobile")}
                      aria-label="移动视图"
                      className={`rounded-md p-1.5 text-xs transition-colors ${
                        viewport === "mobile"
                          ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                          : "text-[var(--dim)] hover:text-[var(--text)]"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    aria-label="刷新预览"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--dim)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : null}

              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--brand)]"
              >
                新窗口打开
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </>
          ) : null}
        </div>
      </div>

      {showHealthWarning ? (
        <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <span>
            {work.health?.status === "expired"
              ? "该 TestFlight 测试链接可能已满额或失效，右侧复现步骤仍可正常查阅。"
              : `外部访问链接近期巡检异常（${work.health?.note || "暂不可达"}），右侧复现步骤仍可正常查阅。`}
          </span>
        </div>
      ) : null}

      <div className="bg-dot-grid relative flex min-h-[460px] flex-1 flex-col items-center justify-center bg-[var(--surface-alt)] p-4 lg:min-h-[600px]">
        {work.type === "miniprogram" ? (
          <div className="shadow-card flex w-full max-w-md flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <QrCode className="h-3.5 w-3.5" aria-hidden />
              微信小程序访问入口
            </div>

            <h2 className="mt-3 text-xl font-bold text-[var(--text)]">{work.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              {isWeChatBrowser
                ? "当前处于微信浏览器环境，长按下方小程序码即可进入。"
                : "请使用微信扫描下方官方小程序码，或在移动端复制微信口令打开。"}
            </p>

            {safeWxQrUrl ? (
              <div className="mt-5 rounded-xl border border-[var(--border)] bg-white p-3 shadow-xs">
                <Image
                  src={safeWxQrUrl}
                  alt={`${work.title} 官方小程序码`}
                  width={184}
                  height={184}
                  className="h-46 w-46 object-contain"
                />
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-5 py-6 text-xs text-[var(--dim)]">
                作者未提供小程序码图片，请使用下方微信口令访问。
              </div>
            )}

            {work.links.wxCommand ? (
              <div className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 text-left">
                <div className="text-[11px] font-medium text-[var(--dim)]">
                  微信口令（发送至「文件传输助手」或任意会话后点击打开）
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <code className="truncate font-mono text-xs text-[var(--text)]">{work.links.wxCommand}</code>
                  <button
                    type="button"
                    onClick={handleCopyWxOnly}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-alt)]"
                  >
                    {copiedWx ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedWx ? "已复制" : "复制"}
                  </button>
                </div>
              </div>
            ) : null}

            {!isWeChatBrowser && work.links.wxCommand ? (
              <button
                type="button"
                onClick={handleWeChatLaunch}
                className="hover-shadow-brand mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Smartphone className="h-4 w-4" aria-hidden />
                复制口令并唤起微信
              </button>
            ) : null}

            {copiedWx ? (
              <p className="mt-2.5 text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
                口令已复制。如未自动唤起微信，请手动切换至微信并发送至「文件传输助手」打开。
              </p>
            ) : null}

            {wxReturnPrompt ? (
              <div className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--text)]">
                  <Sparkles className="h-4 w-4 text-[var(--brand)]" aria-hidden />
                  体验完成？
                </div>
                <p className="mt-1 text-xs text-[var(--dim)]">
                  如果该作品对你有帮助，欢迎点赞收藏，或参考右侧复现步骤自行构建。
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLikeFromReturn();
                      setWxReturnPrompt(false);
                    }}
                    className="rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                  >
                    点赞支持
                  </button>
                  {nextSlug ? (
                    <Link
                      href={`/work/${nextSlug}`}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                    >
                      查看下一个
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : canEmbedInline && embedUrl ? (
          <div
            className={
              viewport === "mobile"
                ? "relative h-[580px] w-[340px] max-w-full overflow-hidden rounded-[34px] border-[8px] border-[#0F172A] bg-[var(--surface)] shadow-xl dark:border-slate-700"
                : "h-full min-h-[480px] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm lg:min-h-[600px]"
            }
          >
            <iframe
              key={`${embedUrl}-${reloadNonce}`}
              src={embedUrl}
              title={work.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0 bg-white"
            />
          </div>
        ) : embedUrl ? (
          <div className="shadow-card flex w-full max-w-md flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            {safeCoverUrl ? (
              <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)]">
                <Image src={safeCoverUrl} alt={work.title} fill className="object-cover" />
              </div>
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
                <ExternalLink className="h-5 w-5" aria-hidden />
              </div>
            )}
            <h2 className="mt-3 text-lg font-bold text-[var(--text)]">{work.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              目标站点启用了内嵌访问限制，暂不支持页内预览，请点击下方按钮在新标签页中打开。
            </p>
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover-shadow-brand mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              在新标签页中打开
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => setForceEmbed(true)}
              className="mt-3 text-xs text-[var(--dim)] underline underline-offset-2 hover:text-[var(--text)]"
            >
              尝试在页内加载
            </button>
          </div>
        ) : (
          <div className="shadow-card flex max-w-md flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
              <Puzzle className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="mt-3 text-lg font-bold text-[var(--text)]">{work.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--dim)]">请前往对应应用商店或发布页获取安装。</p>
            {safeStoreUrl ? (
              <a
                href={safeStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-shadow-brand mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                前往获取页面
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </div>
        )}
      </div>

      {(work.type === "app" || work.type === "extension") &&
        (safeIosUrl || safeAndroidUrl || safeStoreUrl) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs">
            <span className="font-semibold text-[var(--dim)]">
              {work.type === "app" ? "客户端获取渠道：" : "扩展安装入口："}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {safeIosUrl ? (
                <a
                  href={safeIosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 font-semibold transition-colors ${
                    visitorOs === "ios"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand)]"
                  }`}
                >
                  {work.links.isTestFlight ? "iOS TestFlight（名额受限）" : "App Store"}
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              ) : null}

              {safeAndroidUrl ? (
                <a
                  href={safeAndroidUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 font-semibold transition-colors ${
                    visitorOs === "android"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand)]"
                  }`}
                >
                  Android 下载
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              ) : null}

              {safeStoreUrl ? (
                <a
                  href={safeStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  前往商店安装
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        )}
    </section>
  );
}
