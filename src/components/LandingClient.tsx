"use client";

import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import {
  ArrowRight,
  Bookmark,
  Bot,
  Check,
  Compass,
  Copy,
  Cpu,
  Droplets,
  Eye,
  Layers,
  Monitor,
  PlayCircle,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Upload,
  Wand2,
} from "lucide-react";
import { BrandLogo, SiteFooter } from "@/components/SiteChrome";

interface MarqueeModelItem {
  name: string;
  region: "domestic" | "global";
  vision?: boolean;
}

interface LandingProps {
  agentCount: number;
  modelCount: number;
  workTypeCount: number;
  marqueeAgents: string[];
  marqueeModels: MarqueeModelItem[];
}

const DEMO_STACKS = [
  { agent: "Trae", model: "DeepSeek-V4-Pro", tag: "国产直连" },
  { agent: "Cursor / Grok Build", model: "Kimi-K3", tag: "前端丝滑" },
  { agent: "Antigravity", model: "Gemini 4 Neon", tag: "多模态强" },
  { agent: "Claude Code", model: "Claude Opus 5.5", tag: "长程工程" },
] as const;

const DEMO_PRESETS = [
  {
    key: "countdown",
    label: "考研倒数日",
    theme: "考研倒数日",
    metric: "128 天",
    sub: "距离目标日 · 每日自动刷新",
    actionLabel: "切换卡片色调",
  },
  {
    key: "water",
    label: "每日喝水打卡",
    theme: "每日喝水打卡",
    metric: "5 / 8 杯",
    sub: "已完成 62% · 本地自动保存",
    actionLabel: "+1 喝一杯水",
  },
  {
    key: "payday",
    label: "发工资倒计时",
    theme: "发工资倒计时",
    metric: "6 天",
    sub: "本月进度 80% · 手机桌面适配",
    actionLabel: "加一天激励语",
  },
] as const;

const STEP_ITEMS = [
  {
    id: 0,
    step: "01",
    icon: PlayCircle,
    title: "点开直接试玩",
    desc: "网页支持电脑与手机视图一键切换，小程序直给官方码与口令，零环境门槛。",
  },
  {
    id: 1,
    step: "02",
    icon: Wand2,
    title: "改几个词抄回家",
    desc: "把配方里高亮的关键词替换成你的想法，一键复制提示词或下载文字教程。",
  },
  {
    id: 2,
    step: "03",
    icon: Upload,
    title: "30 秒脱敏投稿",
    desc: "贴入聊天记录，系统自动隐去密钥、手机号与邮箱，整理成漂亮的作品页。",
  },
] as const;

const FEATURES = [
  {
    icon: Bot,
    badge: "平级架构",
    title: "Agent 与具体模型平级检索",
    desc: "不止按工具找，也能按具体模型版本找。Trae、Cursor、Claude Code、OpenClaw 与 DeepSeek-V4、Kimi-K3、MiniMax M4、GLM-5.3、Step 5 等 2026 主力模型自由组合。",
  },
  {
    icon: Layers,
    badge: "多端形态",
    title: "覆盖 5 种日常作品形态",
    desc: "网页作品、微信小程序、手机 App、浏览器小工具、桌面软件统一收录，电脑和手机随时打开就能体验。",
  },
  {
    icon: ShieldCheck,
    badge: "隐私守护",
    title: "聊天记录自动脱敏 · 不落盘",
    desc: "投稿整理前自动识别并替换 API 密钥、手机号、邮箱与内网地址，且服务器不留存原始聊天记录。",
  },
  {
    icon: Sparkles,
    badge: "真实可玩",
    title: "先审后发 · 拒绝虚构演示",
    desc: "每一件上架作品均经过审核并附带真实体验入口与完整步骤，配方默认遵循 CC BY 4.0 协议开放复现。",
  },
] as const;

function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((prev) => ({ ...prev, visible: false }))}
      className={`relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, rgba(59, 130, 246, 0.08), rgba(124, 58, 237, 0.04) 40%, transparent 72%)`,
        }}
        aria-hidden
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function LandingClient({
  agentCount,
  modelCount,
  workTypeCount,
  marqueeAgents,
  marqueeModels,
}: LandingProps) {
  // Interactive Hero Simulator state
  const [stackIdx, setStackIdx] = useState(0);
  const [presetKey, setPresetKey] = useState<(typeof DEMO_PRESETS)[number]["key"]>("water");
  const [customTheme, setCustomTheme] = useState("每日喝水打卡");
  const [simCups, setSimCups] = useState(5);
  const [simAccentIdx, setSimAccentIdx] = useState(0);
  const [copiedDemo, setCopiedDemo] = useState(false);

  // Interactive 3-Step Demo state
  const [activeStep, setActiveStep] = useState<number>(0);
  const [demoViewport, setDemoViewport] = useState<"desktop" | "mobile">("desktop");
  const [stepCopied, setStepCopied] = useState(false);
  const [sanitized, setSanitized] = useState(true);

  const currentStack = DEMO_STACKS[stackIdx] ?? DEMO_STACKS[0];
  const currentPreset = DEMO_PRESETS.find((p) => p.key === presetKey) ?? DEMO_PRESETS[0];
  const displayTheme = customTheme.trim() || currentPreset.theme;

  const ACCENT_PALETTES = [
    { pill: "bg-blue-50 text-blue-700 border-blue-200", bar: "from-blue-600 to-cyan-500" },
    { pill: "bg-violet-50 text-violet-700 border-violet-200", bar: "from-violet-600 to-indigo-500" },
    { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", bar: "from-emerald-600 to-teal-500" },
  ];
  const palette = ACCENT_PALETTES[simAccentIdx % ACCENT_PALETTES.length];

  const resolvedDemoPrompt = `用 ${currentStack.agent} + ${currentStack.model} 做一个「${displayTheme}」轻量网页，浅色简洁卡片风，数据存在浏览器里，手机和电脑打开都要排版精致。`;

  async function handleCopyDemoPrompt() {
    try {
      await navigator.clipboard.writeText(resolvedDemoPrompt);
      setCopiedDemo(true);
      setTimeout(() => setCopiedDemo(false), 2000);
    } catch {}
  }

  function handleSelectPreset(preset: (typeof DEMO_PRESETS)[number]) {
    setPresetKey(preset.key);
    setCustomTheme(preset.theme);
  }

  function handleMiniWidgetAction() {
    if (presetKey === "water") {
      setSimCups((c) => (c >= 8 ? 1 : c + 1));
    } else {
      setSimAccentIdx((i) => (i + 1) % ACCENT_PALETTES.length);
    }
  }

  const doubledAgents = [...marqueeAgents, ...marqueeAgents];
  const doubledModels = [...marqueeModels, ...marqueeModels];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top Sticky Glass Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-4">
          <BrandLogo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
            <Link
              href="/explore"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-[var(--surface-alt)] hover:text-zinc-900"
            >
              作品广场
            </Link>
            <Link
              href="/submit"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-[var(--surface-alt)] hover:text-zinc-900"
            >
              投稿工坊
            </Link>
            <Link
              href="/collections"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-[var(--surface-alt)] hover:text-zinc-900"
            >
              我的收藏与草稿
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)] md:hidden"
            >
              <Bookmark className="h-3.5 w-3.5 text-zinc-500" aria-hidden />
              我的
            </Link>
            <Link
              href="/explore"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] shadow-xs transition-all hover:bg-[var(--accent-hover)] hover:shadow-sm sm:text-sm"
            >
              进入广场
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Luminous Tech Grid + Split Interactive Playground */}
        <section className="relative overflow-hidden border-b border-[var(--border)] bg-white">
          {/* Subtle animated aurora orbs + crisp tech grid */}
          <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden />
          <div
            className="animate-aurora pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-400/15 blur-3xl"
            aria-hidden
          />
          <div
            className="animate-aurora-delayed pointer-events-none absolute -right-20 top-12 h-96 w-96 rounded-full bg-violet-400/15 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent"
            aria-hidden
          />

          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 lg:py-20">
            {/* Hero Left Copy */}
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/90 px-3 py-1 text-xs font-medium text-zinc-700 shadow-2xs backdrop-blur-xs">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>无界造物 WUJIE · 2026 AI 作品体验与复现平台</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-[46px] lg:leading-[1.16]">
                试玩普通人用 AI 做的
                <br />
                <span className="text-tech-gradient">真实有趣作品</span>，
                <br />
                顺手把做法抄回家
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--dim)] sm:text-base">
                不需要懂代码，也不用折腾复杂配置。直接体验网页、微信小程序与手机 App，按{" "}
                <strong className="font-semibold text-zinc-900">Agent 工具</strong> 与{" "}
                <strong className="font-semibold text-zinc-900">2026 最新大模型</strong>{" "}
                平级检索，改几个词就能复现出你的专属版本。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/explore"
                  className="group inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-md"
                >
                  <Compass className="h-4 w-4" aria-hidden />
                  浏览作品广场
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white/90 px-5 py-3 text-sm font-semibold text-zinc-800 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-400 hover:bg-white"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  投稿我的作品
                </Link>
              </div>

              {/* Factual Catalog Metrics */}
              <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-white/85 px-3.5 py-2.5 backdrop-blur-xs transition-colors hover:border-zinc-300">
                  <div className="text-lg font-bold tracking-tight text-zinc-950">
                    {agentCount}+
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">主流 Agent 工具</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/85 px-3.5 py-2.5 backdrop-blur-xs transition-colors hover:border-zinc-300">
                  <div className="text-lg font-bold tracking-tight text-zinc-950">
                    {modelCount}+
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">2026 国产+海外模型</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/85 px-3.5 py-2.5 backdrop-blur-xs transition-colors hover:border-zinc-300">
                  <div className="text-lg font-bold tracking-tight text-zinc-950">
                    {workTypeCount} 种
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">多端作品形态</div>
                </div>
              </div>
            </div>

            {/* Hero Right — Interactive Live "改词复现" Simulator */}
            <div className="animate-fade-up" style={{ animationDelay: "90ms" }}>
              <SpotlightCard className="rounded-2xl border border-zinc-200/90 bg-white/95 shadow-[0_18px_45px_-20px_rgba(15,23,42,0.16)] backdrop-blur-md">
                {/* Animated luminous scan beam along top edge */}
                <div className="relative h-0.5 w-full overflow-hidden bg-zinc-100" aria-hidden>
                  <div className="animate-beam absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-blue-500 to-violet-500" />
                </div>

                {/* Window chrome */}
                <div className="flex items-center justify-between border-b border-[var(--border)] bg-[#fafafa]/90 px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden>
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                    <Terminal className="h-3 w-3 text-blue-600" aria-hidden />
                    <span>互动演示 · 试试改词复现</span>
                  </div>
                  <Link
                    href={`/explore?agent=${encodeURIComponent(currentStack.agent)}&model=${encodeURIComponent(currentStack.model)}`}
                    className="text-[11px] font-semibold text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    搜同款 →
                  </Link>
                </div>

                <div className="space-y-4 p-4 sm:p-5">
                  {/* Stack Switcher */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
                      <span>1. 切换 Agent × 具体模型组合</span>
                      <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        {currentStack.tag}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {DEMO_STACKS.map((st, idx) => {
                        const active = idx === stackIdx;
                        return (
                          <button
                            key={st.model}
                            type="button"
                            onClick={() => setStackIdx(idx)}
                            className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-all ${
                              active
                                ? "border-zinc-900 bg-zinc-900 text-white shadow-xs"
                                : "border-[var(--border)] bg-white text-zinc-700 hover:border-zinc-400"
                            }`}
                          >
                            <span className="truncate">{st.agent.split(" ")[0]}</span>
                            <span
                              className={`truncate font-mono text-[10px] ${
                                active ? "text-zinc-300" : "text-zinc-400"
                              }`}
                            >
                              {st.model}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Variable Customizer */}
                  <div className="rounded-xl border border-[var(--border)] bg-[#fafafa] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-zinc-600">
                        2. 替换关键词{" "}
                        <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-amber-900">
                          {"{{主题}}"}
                        </code>
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {DEMO_PRESETS.map((p) => (
                          <button
                            key={p.key}
                            type="button"
                            onClick={() => handleSelectPreset(p)}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                              presetKey === p.key && customTheme === p.theme
                                ? "bg-zinc-900 text-white"
                                : "border border-[var(--border)] bg-white text-zinc-600 hover:border-zinc-400"
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={customTheme}
                      onChange={(e) => setCustomTheme(e.target.value)}
                      maxLength={24}
                      aria-label="自定义演示主题"
                      placeholder="输入你想做的小工具名称…"
                      className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-black/5"
                    />

                    {/* Live Prompt Preview */}
                    <div className="mt-2.5 rounded-lg border border-zinc-200/80 bg-white p-2.5 text-xs leading-relaxed text-zinc-700">
                      用 <span className="font-semibold text-zinc-950">{currentStack.agent}</span> +{" "}
                      <span className="font-semibold text-zinc-950">{currentStack.model}</span>{" "}
                      做一个「
                      <mark className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-950">
                        {displayTheme}
                      </mark>
                      」轻量网页，浅色简洁卡片风，数据存在浏览器里，手机和电脑打开都要排版精致。
                    </div>
                  </div>

                  {/* Live Interactive Output Mini-App Card */}
                  <div className="rounded-xl border border-[var(--border)] bg-white p-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${palette.pill}`}
                        >
                          <Droplets className="h-3 w-3" aria-hidden />
                          实时效果预览
                        </span>
                        <span className="truncate text-xs font-bold text-zinc-900">
                          {displayTheme}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleMiniWidgetAction}
                        className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-1 text-[11px] font-semibold text-zinc-800 transition-transform hover:bg-zinc-200/80 active:scale-95"
                      >
                        {currentPreset.actionLabel}
                      </button>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <div className="text-2xl font-bold tracking-tight text-zinc-950">
                        {presetKey === "water" ? `${simCups} / 8 杯` : currentPreset.metric}
                      </div>
                      <span className="text-[11px] text-[var(--dim)]">
                        {presetKey === "water"
                          ? `已完成 ${Math.round((simCups / 8) * 100)}% · 点击右上角体验交互`
                          : currentPreset.sub}
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${palette.bar}`}
                        style={{
                          width:
                            presetKey === "water"
                              ? `${Math.min(100, Math.round((simCups / 8) * 100))}%`
                              : presetKey === "payday"
                                ? "80%"
                                : "66%",
                        }}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5">
                      <span className="text-[11px] text-zinc-400">
                        真实作品详情页支持一键改词与整套复制
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyDemoPrompt}
                        className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-zinc-700"
                      >
                        {copiedDemo ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            已复制提示词
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            复制这段提示词
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* DUAL-TRACK INFINITE MARQUEE — 2026 Agent & Model Ecosystem */}
        <section className="border-b border-[var(--border)] bg-[#fafafa] py-8">
          <div className="mx-auto mb-5 flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                ECOSYSTEM
              </span>
              <span className="h-3.5 w-px bg-[var(--border)]" aria-hidden />
              <span className="text-sm font-bold text-zinc-900">
                点击任意 Agent 或 2026 模型，带条件直达作品广场
              </span>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 transition-colors hover:text-zinc-950"
            >
              打开完整平级筛选器
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="marquee-mask space-y-2.5 overflow-hidden">
            {/* Row 1: Agents moving left */}
            <div className="flex w-max gap-2.5 animate-marquee-left hover:[animation-play-state:paused]">
              {doubledAgents.map((agent, idx) => (
                <Link
                  key={`a-${idx}-${agent}`}
                  href={`/explore?agent=${encodeURIComponent(agent)}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                >
                  <Bot className="h-3.5 w-3.5 opacity-60" aria-hidden />
                  <span>{agent}</span>
                </Link>
              ))}
            </div>

            {/* Row 2: 2026 Models moving right */}
            <div className="flex w-max gap-2.5 animate-marquee-right hover:[animation-play-state:paused]">
              {doubledModels.map((m, idx) => (
                <Link
                  key={`m-${idx}-${m.name}`}
                  href={`/explore?model=${encodeURIComponent(m.name)}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      m.region === "domestic" ? "bg-blue-500" : "bg-violet-500"
                    }`}
                    aria-hidden
                  />
                  <Cpu className="h-3.5 w-3.5 opacity-55" aria-hidden />
                  <span>{m.name}</span>
                  {m.vision ? <Eye className="h-3 w-3 opacity-45" aria-hidden /> : null}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE 3-STEP WORKFLOW STAGE */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                HOW IT WORKS
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                三步玩转无界造物
              </h2>
              <p className="mt-1.5 text-sm text-[var(--dim)]">
                点选左侧步骤，实时体验作品试玩、改词复现与隐私自动脱敏流程。
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            {/* Step Tabs */}
            <div className="space-y-3">
              {STEP_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeStep === item.id;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(item.id)}
                    aria-pressed={active}
                    className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all duration-200 ${
                      active
                        ? "border-zinc-900 bg-white shadow-sm ring-1 ring-zinc-900/5"
                        : "border-[var(--border)] bg-white/70 hover:border-zinc-300 hover:bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        active
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-[var(--border)] bg-[var(--surface-alt)] text-zinc-700"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-zinc-950">{item.title}</span>
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            active ? "text-zinc-900" : "text-zinc-400"
                          }`}
                        >
                          STEP {item.step}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Step Visual Stage */}
            <div className="bg-dot-grid flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[#f4f4f5] p-5 sm:p-6">
              {activeStep === 0 ? (
                <div className="flex h-full flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800">
                      互动演示 · 桌面 / 手机双视图体验台
                    </span>
                    <div className="inline-flex rounded-lg border border-[var(--border)] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setDemoViewport("desktop")}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          demoViewport === "desktop"
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-600 hover:text-zinc-900"
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" aria-hidden />
                        电脑视图
                      </button>
                      <button
                        type="button"
                        onClick={() => setDemoViewport("mobile")}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          demoViewport === "mobile"
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-600 hover:text-zinc-900"
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" aria-hidden />
                        手机框
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-1 items-center justify-center">
                    <div
                      className={`overflow-hidden bg-white shadow-md transition-all duration-300 ${
                        demoViewport === "mobile"
                          ? "w-[228px] rounded-[28px] border-[6px] border-zinc-900 p-4"
                          : "w-full rounded-xl border border-[var(--border)] p-5"
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                        <span className="text-xs font-bold text-zinc-900">极简番茄钟 · 试玩窗</span>
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          在线运行
                        </span>
                      </div>
                      <div className="py-5 text-center">
                        <div className="font-mono text-3xl font-bold tracking-tight text-zinc-950">
                          25:00
                        </div>
                        <p className="mt-1 text-[11px] text-zinc-400">
                          {demoViewport === "mobile"
                            ? "手机端自适应排版预览"
                            : "宽屏直接试玩，无需下载安装包"}
                        </p>
                        <div className="mt-4 flex justify-center gap-2">
                          <span className="rounded-lg bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-white">
                            开始专注
                          </span>
                          <span className="rounded-lg border border-[var(--border)] px-3 py-1 text-[11px] font-medium text-zinc-600">
                            重置
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeStep === 1 ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800">
                      互动演示 · 配方变量高亮与一键复制
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStepCopied(true);
                        setTimeout(() => setStepCopied(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-zinc-700"
                    >
                      {stepCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      {stepCopied ? "已复制整套步骤" : "一键复制全部步骤"}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-2xs">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-zinc-700">
                          第 1 步 · 搭出初版
                        </span>
                        <span className="font-bold text-zinc-900">先做出核心界面与本地保存</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                        帮我做一个「
                        <mark className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-950">
                          {displayTheme}
                        </mark>
                        」网页，支持添加和删除卡片，刷新页面后数据保留在本地浏览器里。
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-2xs">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-zinc-700">
                          第 2 步 · 细节打磨
                        </span>
                        <span className="font-bold text-zinc-900">优化手机端显示与微动效</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                        给每个操作加上轻微的过渡动画，并确保在微信内置浏览器和手机竖屏下按钮不遮挡。
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeStep === 2 ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                      互动演示 · 聊天记录自动隐私脱敏
                    </span>
                    <button
                      type="button"
                      onClick={() => setSanitized((v) => !v)}
                      className="rounded-lg bg-zinc-900 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-zinc-700"
                    >
                      {sanitized ? "对比脱敏前原文" : "一键模拟自动脱敏"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-white p-4 shadow-2xs">
                    <div className="text-[11px] font-semibold text-zinc-400">
                      {sanitized ? "脱敏后（安全整理，服务器不保存原文）" : "粘贴的原始对话示例（含敏感信息）"}
                    </div>
                    <div className="mt-2.5 space-y-2.5 font-mono text-xs leading-relaxed text-zinc-800">
                      <p>
                        我：先接上我的测试密钥{" "}
                        {sanitized ? (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            [已自动脱敏：API 密钥]
                          </span>
                        ) : (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200">
                            sk-demo-9f8a7b6c5d4e
                          </span>
                        )}{" "}
                        跑通接口。
                      </p>
                      <p>
                        我：页脚联系方式先放{" "}
                        {sanitized ? (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            [已自动脱敏：手机号]
                          </span>
                        ) : (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200">
                            13800138000
                          </span>
                        )}{" "}
                        和{" "}
                        {sanitized ? (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            [已自动脱敏：邮箱]
                          </span>
                        ) : (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200">
                            demo@example.com
                          </span>
                        )}
                        。
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* SPOTLIGHT FEATURE BENTO GRID */}
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-600">
            WHY WUJIE
          </div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            为普通人打磨的 AI 作品社区
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <SpotlightCard
                  key={feat.title}
                  className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-zinc-900">
                      <Icon className="h-5 w-5" aria-hidden />
                    </div>
                    <span className="rounded-full border border-[var(--border)] bg-[#fafafa] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-zinc-950">{feat.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                    {feat.desc}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        {/* HIGH-CONTRAST OBSIDIAN TECH FINALE CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
            <div className="bg-tech-grid-dark pointer-events-none absolute inset-0" aria-hidden />
            <div
              className="animate-aurora pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-blue-500/25 blur-3xl"
              aria-hidden
            />
            <div
              className="animate-aurora-delayed pointer-events-none absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"
              aria-hidden
            />

            <div className="relative z-10 flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-zinc-200">
                  <Sparkles className="h-3.5 w-3.5 text-blue-300" aria-hidden />
                  第一批真实作品正在征集中
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                  把你的 AI 灵感作品，放进广场第一排
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  不论是 10 分钟做的生活小工具，还是打磨了一周的创意应用，贴入聊天记录就能快速生成展示页。
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
                <Link
                  href="/explore"
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-all hover:-translate-y-0.5 hover:bg-zinc-100"
                >
                  进入作品广场
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-white/15"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  投稿我的作品
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
