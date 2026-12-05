"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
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
  nextSlug: string;
}) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">(
    work.type === "app" ? "mobile" : "desktop",
  );
  const [reloadNonce, setReloadNonce] = useState(0);
  const [copiedWx, setCopiedWx] = useState(false);
  const [wxReturnPrompt, setWxReturnPrompt] = useState(false);
  const [waitingWxReturn, setWaitingWxReturn] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [visitorOs, setVisitorOs] = useState<"ios" | "android" | "desktop">("desktop");

  const safeLiveUrl = isSafeHttpUrl(work.links.liveUrl) ? work.links.liveUrl : undefined;
  const safeDemoUrl = isSafeHttpUrl(work.links.demoUrl) ? work.links.demoUrl : undefined;
  const safeWxQrUrl = isSafeHttpUrl(work.links.wxQrUrl) ? work.links.wxQrUrl : undefined;
  const safeIosUrl = isSafeHttpUrl(work.links.iosUrl) ? work.links.iosUrl : undefined;
  const safeAndroidUrl = isSafeHttpUrl(work.links.androidUrl) ? work.links.androidUrl : undefined;
  const safeStoreUrl = isSafeHttpUrl(work.links.storeUrl) ? work.links.storeUrl : undefined;

  const hasHealthWarn = work.health?.status === "degraded" || work.health?.status === "expired";

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setVisitorOs("ios");
    else if (/android/.test(ua)) setVisitorOs("android");
    else setVisitorOs("desktop");
  }, []);

  useEffect(() => {
    const target = safeWxQrUrl ? null : work.links.wxCommand || safeLiveUrl || "";
    if (!target) return;
    let active = true;
    QRCode.toDataURL(target, {
      width: 220,
      margin: 2,
      color: { dark: "#101013", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [work.links.wxCommand, safeWxQrUrl, safeLiveUrl]);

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
      setTimeout(() => setCopiedWx(false), 3000);
    } catch {}
    setWaitingWxReturn(true);
    window.location.href = "weixin://";
  }

  async function handleCopyWxOnly() {
    const cmd = work.links.wxCommand ?? "";
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedWx(true);
      setTimeout(() => setCopiedWx(false), 2500);
    } catch {}
  }

  const embedUrl = safeLiveUrl || safeDemoUrl;

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-alt)]/70 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
            返回广场
          </Link>

          <span className="hidden items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 sm:inline-flex">
            <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden />
            第三方作品，请勿输入敏感密码
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {embedUrl ? (
            <>
              <div className="flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  aria-label="PC 宽屏视图"
                  className="rounded-full p-1.5 text-xs transition-colors"
                  style={
                    viewport === "desktop"
                      ? { background: "var(--surface-alt)", color: "var(--accent)" }
                      : { color: "var(--dim)" }
                  }
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  aria-label="手机框视图"
                  className="rounded-full p-1.5 text-xs transition-colors"
                  style={
                    viewport === "mobile"
                      ? { background: "var(--surface-alt)", color: "var(--accent)" }
                      : { color: "var(--dim)" }
                  }
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                aria-label="重新加载预览"
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--dim)] hover:text-[var(--text)]"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>

              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
              >
                新窗口打开
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </>
          ) : null}
        </div>
      </div>

      {hasHealthWarn ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden />
            <span>
              {work.health?.testFlightWarning
                ? "巡检提示：该作品的 TestFlight 名额可能已满或已过期。"
                : `巡检提示：在线体验链接最近检测异常（${work.health?.note || "可能无法嵌入或暂时离线"}）。`}
              右侧 Prompt 配方仍可完整复刻！
            </span>
          </div>
          {embedUrl ? (
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-bold text-amber-300 underline hover:text-amber-200"
            >
              尝试新窗口打开 →
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="relative flex min-h-[460px] flex-1 flex-col items-center justify-center bg-[#0a0a0c] p-3 lg:min-h-[600px]">
        {work.type === "miniprogram" ? (
          <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--coral)]/15 px-3 py-1 text-xs font-bold text-[var(--coral)]">
              <QrCode className="h-3.5 w-3.5" aria-hidden />
              微信小程序 · 零成本直达体验
            </div>

            <h2 className="mt-3 text-xl font-black">{work.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              PC 端可直接微信扫码；手机端点击下方按钮自动复制口令并拉起微信。
            </p>

            <div className="mt-5 rounded-2xl bg-white p-3 shadow-inner">
              {safeWxQrUrl ? (
                <Image src={safeWxQrUrl} alt={`${work.title} 小程序码`} width={176} height={176} unoptimized className="h-44 w-44 object-contain" />
              ) : qrDataUrl ? (
                <Image src={qrDataUrl} alt={`${work.title} 体验二维码`} width={176} height={176} unoptimized className="h-44 w-44" />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center text-xs text-zinc-500">
                  生成小程序码中…
                </div>
              )}
            </div>

            {work.links.wxCommand ? (
              <div className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-left">
                <div className="text-[11px] font-semibold text-[var(--dim)]">
                  微信口令（粘贴到任意聊天窗口点击即可）
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <code className="truncate text-xs text-[var(--accent)]">{work.links.wxCommand}</code>
                  <button
                    type="button"
                    onClick={handleCopyWxOnly}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--surface-alt)] px-2 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
                  >
                    {copiedWx ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedWx ? "已复制" : "复制"}
                  </button>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleWeChatLaunch}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition-transform active:scale-95"
              style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Smartphone className="h-4 w-4" aria-hidden />
              去微信体验（自动复制口令并拉起）
            </button>

            {copiedWx ? (
              <p className="mt-2.5 text-xs font-medium text-[var(--accent)]">
                已复制口令！打开微信后粘贴到任意聊天框点击即可进入。
              </p>
            ) : null}

            {wxReturnPrompt ? (
              <div className="mt-4 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-3.5 text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--accent)]">
                  <Sparkles className="h-4 w-4" aria-hidden />
                  体验完了？
                </div>
                <p className="mt-1 text-xs text-[var(--text)]/80">
                  喜欢这个小程序的话，顺手点个赞或直接抄右侧的 Prompt 配方吧！
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLikeFromReturn();
                      setWxReturnPrompt(false);
                    }}
                    className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--accent-ink)]"
                  >
                    给作品点个赞
                  </button>
                  <Link
                    href={`/work/${nextSlug}`}
                    className="rounded-full bg-[var(--surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--text)]"
                  >
                    继续逛下一个
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        ) : embedUrl ? (
          <div
            className={
              viewport === "mobile"
                ? "relative h-[580px] w-[340px] max-w-full overflow-hidden rounded-[34px] border-[8px] border-[#26262e] bg-black shadow-2xl"
                : "h-full min-h-[480px] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black lg:min-h-[600px]"
            }
          >
            <iframe
              key={`${embedUrl}-${reloadNonce}`}
              src={embedUrl}
              title={work.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0 bg-white"
            />
          </div>
        ) : (
          <div className="flex max-w-md flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <Puzzle className="h-10 w-10 text-[var(--accent)]" aria-hidden />
            <h2 className="mt-3 text-lg font-extrabold">{work.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              该作品为本地扩展或独立安装包，请点击下方按钮前往商店安装体验。
            </p>
            {safeStoreUrl ? (
              <a
                href={safeStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold"
                style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
              >
                前往扩展商店安装
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </div>
        )}
      </div>

      {(work.type === "app" || work.type === "extension") && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-alt)]/60 px-4 py-2.5 text-xs">
          <span className="font-semibold text-[var(--dim)]">
            {work.type === "app" ? "安装到真机体验：" : "浏览器扩展商店入口："}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {safeIosUrl ? (
              <a
                href={safeIosUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-bold transition-colors"
                style={
                  visitorOs === "ios"
                    ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                    : { borderColor: "var(--border)", color: "var(--text)" }
                }
              >
                {work.links.isTestFlight ? "iOS TestFlight" : "App Store"}
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            ) : null}

            {safeAndroidUrl ? (
              <a
                href={safeAndroidUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-bold transition-colors"
                style={
                  visitorOs === "android"
                    ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                    : { borderColor: "var(--border)", color: "var(--text)" }
                }
              >
                Android / Google Play
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            ) : null}

            {safeStoreUrl ? (
              <a
                href={safeStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-3 py-1 font-bold text-[var(--accent-ink)]"
              >
                Chrome 应用商店
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}