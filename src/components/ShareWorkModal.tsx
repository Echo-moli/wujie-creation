"use client";

import { useState } from "react";
import { Check, Code2, Copy, Download, Image as ImageIcon, Link2, X } from "lucide-react";
import type { WorkItem } from "@/types/work";

const SITE_ORIGIN = "https://wujie.coolmoli.online";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let cur = "";
    for (const ch of para) {
      if (ctx.measureText(cur + ch).width > maxW && cur.length > 0) {
        lines.push(cur);
        cur = ch;
      } else {
        cur += ch;
      }
    }
    if (cur) lines.push(cur);
  }
  return lines;
}

export function ShareWorkModal({
  work,
  open,
  onClose,
}: {
  work: WorkItem;
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"poster" | "badge">("poster");
  const [posterTheme, setPosterTheme] = useState<"light" | "dark">("dark");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const workUrl = `${SITE_ORIGIN}/work/${work.slug}`;
  const badgeUrl = `${SITE_ORIGIN}/api/badge/${work.slug}`;
  const mdSnippet = `[![无界造物 WUJIE](${badgeUrl})](${workUrl})`;
  const htmlSnippet = `<a href="${workUrl}" target="_blank" rel="noopener noreferrer"><img src="${badgeUrl}" alt="${work.title} - 无界造物 WUJIE" /></a>`;

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  }

  function downloadPoster() {
    setDownloading(true);
    try {
      const w = 900;
      const h = 1200;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isDark = posterTheme === "dark";
      const bg1 = isDark ? "#09090B" : "#F5F7FA";
      const bg2 = isDark ? "#111827" : "#E8EEFA";
      const cardBg = isDark ? "#13141C" : "#FFFFFF";
      const border = isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.1)";
      const ink = isDark ? "#F8FAFC" : "#0F172A";
      const subInk = isDark ? "#94A3B8" : "#475569";
      const accent = isDark ? "#38BDF8" : "#4F46E5";

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, bg1);
      grad.addColorStop(1, bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Ambient glow
      const glow = ctx.createRadialGradient(w * 0.82, h * 0.16, 20, w * 0.82, h * 0.16, 420);
      glow.addColorStop(0, isDark ? "rgba(56,189,248,0.22)" : "rgba(79,70,229,0.14)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Card container
      const pad = 64;
      const cw = w - pad * 2;
      const ch = h - pad * 2;
      ctx.fillStyle = cardBg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, cw, ch, 34);
      ctx.fill();
      ctx.stroke();

      const x = pad + 56;
      const maxW = cw - 112;

      // Brand header
      ctx.font = "700 26px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = accent;
      ctx.fillText("无界造物 WUJIE · 实测可运行作品", x, pad + 78);

      // Tool & Model pills
      const pill1 = work.tools[0] || "AI Agent";
      const pill2 = work.model;
      ctx.font = "600 22px system-ui, -apple-system, sans-serif";
      const p1w = ctx.measureText(pill1).width + 36;
      ctx.fillStyle = isDark ? "#F8FAFC" : "#0F172A";
      ctx.beginPath();
      ctx.roundRect(x, pad + 114, p1w, 46, 12);
      ctx.fill();
      ctx.fillStyle = isDark ? "#09090B" : "#FFFFFF";
      ctx.fillText(pill1, x + 18, pad + 145);

      const p2w = ctx.measureText(pill2).width + 36;
      ctx.fillStyle = isDark ? "rgba(56,189,248,0.15)" : "rgba(79,70,229,0.1)";
      ctx.beginPath();
      ctx.roundRect(x + p1w + 14, pad + 114, p2w, 46, 12);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillText(pill2, x + p1w + 32, pad + 145);

      // Title
      ctx.font = "800 58px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = ink;
      const titleLines = wrapText(ctx, work.title, maxW).slice(0, 2);
      let y = pad + 245;
      for (const line of titleLines) {
        ctx.fillText(line, x, y);
        y += 74;
      }

      // Summary
      ctx.font = "500 26px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = subInk;
      const sumLines = wrapText(ctx, work.summary, maxW).slice(0, 3);
      y += 12;
      for (const line of sumLines) {
        ctx.fillText(line, x, y);
        y += 42;
      }

      // Prompt recipe preview box
      const boxY = Math.max(y + 30, pad + 485);
      const boxH = 340;
      ctx.fillStyle = isDark ? "rgba(255,255,255,0.04)" : "#F8FAFC";
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, boxY, maxW, boxH, 22);
      ctx.fill();
      ctx.stroke();

      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = accent;
      ctx.fillText("完整提示词配方节选（支持替换变量复现）", x + 28, boxY + 46);

      const firstPrompt = work.promptSteps[0]?.prompt || "";
      ctx.font = "400 23px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = isDark ? "#CBD5E1" : "#334155";
      const promptLines = wrapText(ctx, firstPrompt, maxW - 56).slice(0, 6);
      let py = boxY + 94;
      for (const line of promptLines) {
        ctx.fillText(line, x + 28, py);
        py += 37;
      }

      // Footer bar
      const footerY = pad + ch - 110;
      ctx.strokeStyle = border;
      ctx.beginPath();
      ctx.moveTo(x, footerY);
      ctx.lineTo(x + maxW, footerY);
      ctx.stroke();

      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = ink;
      ctx.fillText("在线直接试玩 + 带走完整提示词配方", x, footerY + 48);

      ctx.font = "600 22px ui-monospace, SFMono-Regular, monospace";
      ctx.fillStyle = accent;
      ctx.fillText(workUrl.replace(/^https?:\/\//, ""), x, footerY + 86);

      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `wujie-${work.slug}-poster.png`;
      a.click();
    } finally {
      setTimeout(() => setDownloading(false), 300);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog" aria-modal="true" aria-label="分享海报与外链徽章" className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("poster")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === "poster"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              3:4 分享海报
            </button>
            <button
              type="button"
              onClick={() => setTab("badge")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === "badge"
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              外链徽章 / 链接
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="rounded-lg p-1 text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {tab === "poster" ? (
          <div className="p-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[var(--dim)]">适配小红书 / 即刻 / 微信群（900×1200 高清 PNG）</span>
              <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
                <button
                  type="button"
                  onClick={() => setPosterTheme("light")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    posterTheme === "light"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "text-[var(--dim)]"
                  }`}
                >
                  浅色版
                </button>
                <button
                  type="button"
                  onClick={() => setPosterTheme("dark")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    posterTheme === "dark"
                      ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                      : "text-[var(--dim)]"
                  }`}
                >
                  深空版
                </button>
              </div>
            </div>

            <div
              className={`mx-auto mt-4 flex aspect-[3/4] max-w-[270px] flex-col justify-between rounded-2xl border p-5 shadow-lg ${
                posterTheme === "dark"
                  ? "border-white/12 bg-gradient-to-br from-[#09090B] to-[#111827] text-slate-50"
                  : "border-slate-200 bg-gradient-to-br from-[#F5F7FA] to-[#E8EEFA] text-[#0F172A]"
              }`}
            >
              <div>
                <div
                  className={`text-[10px] font-bold ${
                    posterTheme === "dark" ? "text-sky-400" : "text-indigo-600"
                  }`}
                >
                  无界造物 WUJIE · 实测可运行作品
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      posterTheme === "dark" ? "bg-white text-[#09090B]" : "bg-[#0F172A] text-white"
                    }`}
                  >
                    {work.tools[0]}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      posterTheme === "dark"
                        ? "bg-sky-400/15 text-sky-300"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {work.model}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold leading-tight">{work.title}</h3>
                <p
                  className={`mt-1.5 line-clamp-3 text-[11px] leading-relaxed ${
                    posterTheme === "dark" ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {work.summary}
                </p>
                <div
                  className={`mt-3 rounded-xl border p-2.5 text-[10px] leading-relaxed ${
                    posterTheme === "dark"
                      ? "border-white/10 bg-white/5 text-slate-300"
                      : "border-slate-200 bg-white/80 text-slate-600"
                  }`}
                >
                  <div
                    className={`mb-1 font-bold ${
                      posterTheme === "dark" ? "text-sky-400" : "text-indigo-600"
                    }`}
                  >
                    提示词配方节选
                  </div>
                  <p className="line-clamp-4">{work.promptSteps[0]?.prompt}</p>
                </div>
              </div>
              <div
                className={`border-t pt-2 font-mono text-[9px] ${
                  posterTheme === "dark"
                    ? "border-white/10 text-sky-300"
                    : "border-slate-200 text-indigo-600"
                }`}
              >
                {workUrl.replace(/^https?:\/\//, "")}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={downloadPoster}
                disabled={downloading}
                className="hover-shadow-brand inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                {downloading ? "正在生成..." : "下载 3:4 高清 PNG 海报"}
              </button>
              <button
                type="button"
                onClick={() => copy("url", workUrl)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              >
                {copiedKey === "url" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" />
                )}
                {copiedKey === "url" ? "已复制链接" : "复制链接"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5 text-xs">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="font-semibold text-[var(--text)]">GitHub / 博客实时外链徽章</div>
              <p className="mt-1 text-[var(--dim)]">
                粘贴到项目 README 或个人主页，读者点击即可直达作品在线试玩页。
              </p>
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/badge/${work.slug}`} alt="无界造物 WUJIE 徽章预览" height={28} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text)]">Markdown（推荐用于 GitHub README）</span>
                <button
                  type="button"
                  onClick={() => copy("md", mdSnippet)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                >
                  {copiedKey === "md" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "md" ? "已复制" : "复制"}
                </button>
              </div>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {mdSnippet}
              </pre>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text)]">HTML 嵌入代码</span>
                <button
                  type="button"
                  onClick={() => copy("html", htmlSnippet)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
                >
                  {copiedKey === "html" ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "html" ? "已复制" : "复制"}
                </button>
              </div>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {htmlSnippet}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
