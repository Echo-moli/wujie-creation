"use client";

import { useRef, useState } from "react";
import { Download, Sparkles } from "lucide-react";

type RatioKey = "3:4" | "1:1" | "16:9";

interface ThemePreset {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  ink: string;
  subInk: string;
  cardBg: string;
  dotColor: string;
}

const THEMES: ThemePreset[] = [
  {
    id: "linear-light",
    name: "极简白",
    bgStart: "#F5F7FA",
    bgEnd: "#EBF2FF",
    accent: "#4F46E5",
    ink: "#0F172A",
    subInk: "#475569",
    cardBg: "#FFFFFF",
    dotColor: "rgba(15,23,42,0.08)",
  },
  {
    id: "obsidian",
    name: "深空极光",
    bgStart: "#09090B",
    bgEnd: "#111827",
    accent: "#38BDF8",
    ink: "#F8FAFC",
    subInk: "#94A3B8",
    cardBg: "rgba(255,255,255,0.06)",
    dotColor: "rgba(148,163,184,0.18)",
  },
  {
    id: "indigo-cyan",
    name: "弥散靛青",
    bgStart: "#312E81",
    bgEnd: "#0E7490",
    accent: "#67E8F9",
    ink: "#FFFFFF",
    subInk: "#CBD5E1",
    cardBg: "rgba(255,255,255,0.12)",
    dotColor: "rgba(255,255,255,0.15)",
  },
  {
    id: "warm-paper",
    name: "奶油暖纸",
    bgStart: "#FDF8F3",
    bgEnd: "#F5EBE0",
    accent: "#C2410C",
    ink: "#1C1917",
    subInk: "#57534E",
    cardBg: "#FFFDF9",
    dotColor: "rgba(28,25,23,0.08)",
  },
  {
    id: "terminal",
    name: "终端极客",
    bgStart: "#052E16",
    bgEnd: "#09090B",
    accent: "#4ADE80",
    ink: "#ECFDF5",
    subInk: "#86EFAC",
    cardBg: "rgba(74,222,128,0.08)",
    dotColor: "rgba(74,222,128,0.18)",
  },
  {
    id: "amber",
    name: "落日琥珀",
    bgStart: "#431407",
    bgEnd: "#1E1B4B",
    accent: "#FBBF24",
    ink: "#FFFBEB",
    subInk: "#FDE68A",
    cardBg: "rgba(255,255,255,0.09)",
    dotColor: "rgba(251,191,36,0.18)",
  },
];

const RATIOS: Record<RatioKey, { label: string; w: number; h: number; aspect: string }> = {
  "3:4": { label: "3:4 小红书", w: 900, h: 1200, aspect: "aspect-[3/4]" },
  "1:1": { label: "1:1 方图", w: 1000, h: 1000, aspect: "aspect-square" },
  "16:9": { label: "16:9 横图", w: 1280, h: 720, aspect: "aspect-video" },
};

function wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const ch of para) {
      if (ctx.measureText(line + ch).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export function CardStudioApp() {
  const [badge, setBadge] = useState("AI 实战配方 · 实测可用");
  const [title, setTitle] = useState("用 3 句提示词\n做出能直接运行的工具");
  const [subtitle, setSubtitle] = useState("收录真实可玩的网页与小程序，替换参数即可复刻你的版本");
  const [footer, setFooter] = useState("无界造物 · wujie.coolmoli.online");
  const [themeId, setThemeId] = useState<string>("obsidian");
  const [ratio, setRatio] = useState<RatioKey>("3:4");
  const [exporting, setExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  function exportPng() {
    setExporting(true);
    try {
      const { w, h } = RATIOS[ratio];
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, theme.bgStart);
      grad.addColorStop(1, theme.bgEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle dot grid
      ctx.fillStyle = theme.dotColor;
      for (let x = 36; x < w; x += 36) {
        for (let y = 36; y < h; y += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft ambient glow
      const glow = ctx.createRadialGradient(w * 0.8, h * 0.2, 20, w * 0.8, h * 0.2, w * 0.55);
      glow.addColorStop(0, `${theme.accent}33`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const pad = Math.round(w * 0.085);
      const innerW = w - pad * 2;
      const innerH = h - pad * 2;

      // Glass card
      ctx.save();
      ctx.fillStyle = theme.cardBg;
      ctx.strokeStyle = theme.dotColor;
      ctx.lineWidth = 2;
      const r = 36;
      ctx.beginPath();
      ctx.roundRect(pad, pad, innerW, innerH, r);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const contentX = pad + 56;
      const maxTextW = innerW - 112;

      // Badge pill
      ctx.font = "600 24px system-ui, -apple-system, sans-serif";
      const badgeW = Math.min(maxTextW, ctx.measureText(badge).width + 44);
      ctx.fillStyle = `${theme.accent}26`;
      ctx.beginPath();
      ctx.roundRect(contentX, pad + 60, badgeW, 50, 999);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillText(badge, contentX + 22, pad + 93);

      // Title
      const titleFontSize = ratio === "16:9" ? 56 : 64;
      ctx.font = `800 ${titleFontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = theme.ink;
      const titleLines = wrapCanvasLines(ctx, title, maxTextW).slice(0, 4);
      let cursorY = pad + (ratio === "16:9" ? 190 : 230);
      for (const line of titleLines) {
        ctx.fillText(line, contentX, cursorY);
        cursorY += titleFontSize * 1.32;
      }

      // Accent bar
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.roundRect(contentX, cursorY + 8, 84, 7, 4);
      ctx.fill();

      // Subtitle
      ctx.font = "500 28px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = theme.subInk;
      const subLines = wrapCanvasLines(ctx, subtitle, maxTextW).slice(0, 3);
      let subY = cursorY + 66;
      for (const line of subLines) {
        ctx.fillText(line, contentX, subY);
        subY += 44;
      }

      // Footer
      ctx.strokeStyle = theme.dotColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentX, pad + innerH - 104);
      ctx.lineTo(contentX + maxTextW, pad + innerH - 104);
      ctx.stroke();

      ctx.font = "600 24px ui-monospace, SFMono-Regular, monospace";
      ctx.fillStyle = theme.subInk;
      ctx.fillText(footer, contentX, pad + innerH - 52);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `cover-${ratio.replace(":", "x")}.png`;
      a.click();
    } finally {
      setTimeout(() => setExporting(false), 300);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-4 text-[#0F172A]">
      <canvas ref={canvasRef} className="hidden" />
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(260px,0.9fr)]">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div
            className={`relative flex w-full max-w-[320px] flex-col justify-between overflow-hidden rounded-2xl p-6 shadow-lg transition-all ${RATIOS[ratio].aspect}`}
            style={{
              background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.bgEnd})`,
              color: theme.ink,
            }}
          >
            <div
              className="flex h-full flex-col justify-between rounded-xl border p-5 backdrop-blur-xs"
              style={{
                background: theme.cardBg,
                borderColor: theme.dotColor,
              }}
            >
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ background: `${theme.accent}24`, color: theme.accent }}
                >
                  {badge}
                </span>
                <h2 className="mt-4 whitespace-pre-line text-xl font-extrabold leading-snug tracking-tight">
                  {title}
                </h2>
                <div
                  className="mt-3 h-1 w-10 rounded-full"
                  style={{ background: theme.accent }}
                />
                <p
                  className="mt-3 text-xs leading-relaxed"
                  style={{ color: theme.subInk }}
                >
                  {subtitle}
                </p>
              </div>
              <div
                className="border-t pt-2.5 font-mono text-[10px] font-semibold"
                style={{ borderColor: theme.dotColor, color: theme.subInk }}
              >
                {footer}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            实时预览 · 导出为 {RATIOS[ratio].w}×{RATIOS[ratio].h}px 高清 PNG
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h1 className="flex items-center gap-1.5 text-sm font-bold">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              封面卡片工坊
            </h1>
            <button
              type="button"
              onClick={exportPng}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-600"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? "导出中..." : "下载高清 PNG"}
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <span className="font-medium text-slate-500">比例尺寸</span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(Object.keys(RATIOS) as RatioKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRatio(k)}
                    className={`rounded-lg border py-1.5 font-semibold transition-colors ${
                      ratio === k
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {RATIOS[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="font-medium text-slate-500">配色风格</span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                      themeId === t.id
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                      style={{ background: `linear-gradient(135deg, ${t.bgStart}, ${t.accent})` }}
                    />
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="font-medium text-slate-500">顶部角标</span>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="font-medium text-slate-500">主标题（支持回车换行）</span>
              <textarea
                rows={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="font-medium text-slate-500">副标题说明</span>
              <textarea
                rows={2}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="font-medium text-slate-500">底部署名 / 网址</span>
              <input
                type="text"
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
