"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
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
  Globe,
  Layers,
  Monitor,
  Play,
  PlayCircle,
  Plus,
  Puzzle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Upload,
  Wand2,
} from "lucide-react";
import { BrandLogo, SiteFooter } from "@/components/SiteChrome";
import { ThemeToggle } from "@/components/ThemeToggle";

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
    metric: 128,
    unit: "天",
    sub: "距离目标日 · 每日自动刷新",
    actionLabel: "切换卡片色调",
  },
  {
    key: "water",
    label: "每日喝水打卡",
    theme: "每日喝水打卡",
    metric: 5,
    unit: "/ 8 杯",
    sub: "点满 8 杯触发今日达标庆祝",
    actionLabel: "+1 喝一杯水",
  },
  {
    key: "payday",
    label: "发工资倒计时",
    theme: "发工资倒计时",
    metric: 6,
    unit: "天",
    sub: "本月进度 80% · 手机桌面适配",
    actionLabel: "切换卡片色调",
  },
] as const;

const STEP_ITEMS = [
  {
    id: 0,
    step: "01",
    icon: PlayCircle,
    title: "点开直接试玩",
    desc: "网页支持电脑与手机视图一键平滑形变，小程序直给官方码与口令，零环境门槛。",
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

const FORM_FACTORS = [
  { icon: Globe, label: "网页" },
  { icon: QrCode, label: "小程序" },
  { icon: Smartphone, label: "App" },
  { icon: Puzzle, label: "插件" },
  { icon: Monitor, label: "桌面" },
] as const;

const SCRAMBLE_CHARS = "01#@*$%&!?XZ94";

/** Smooth 0.8s ease-out count-up number on mount */
function CountUp({
  target,
  duration = 800,
  suffix = "",
}: {
  target: number;
  duration?: number;
  suffix?: string;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

/** Mechanical odometer / Number Flow rolling digit display */
function RollingNumber({ value }: { value: number }) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span className="inline-flex items-baseline tabular-nums" aria-label={String(value)}>
      {digits.map((d, idx) => {
        const num = Number(d);
        return (
          <span
            key={`${idx}-${digits.length}`}
            className="relative inline-block h-[1.15em] w-[0.65em] overflow-hidden align-bottom"
          >
            <span
              className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateY(-${num * 10}%)` }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n} className="block h-[1.15em] leading-[1.15em]">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Lightweight localized Canvas Confetti inside the preview card */
function MiniConfetti({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const colors = ["#4f46e5", "#06b6d4", "#38bdf8", "#10b981", "#f59e0b", "#fb7185"];
    const particles = Array.from({ length: 38 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = 3.2 + Math.random() * 4.6;
      return {
        x: rect.width * (0.25 + Math.random() * 0.5),
        y: rect.height * 0.58,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 4 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
      };
    });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= 0.018;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      aria-hidden
    />
  );
}

/** Theme-aware 1px spotlight glowing border + soft inner light card */
function SpotlightCard({
  children,
  className = "",
  innerClassName = "",
  onMouseEnterCard,
  onMouseLeaveCard,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  onMouseEnterCard?: () => void;
  onMouseLeaveCard?: () => void;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseEnter={onMouseEnterCard}
      onMouseLeave={() => {
        setPos((prev) => ({ ...prev, active: false }));
        onMouseLeaveCard?.();
      }}
      className={`group shadow-card hover-shadow-card relative rounded-2xl p-[1px] transition-all duration-300 hover:-translate-y-0.5 ${className}`}
      style={{
        background: pos.active
          ? `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, var(--spotlight-border), var(--spotlight-border-2) 38%, var(--border) 75%)`
          : "var(--border)",
      }}
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded-[15px] bg-[var(--surface)] ${innerClassName}`}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, var(--spotlight-fill), var(--spotlight-fill-2) 45%, transparent 72%)`,
          }}
          aria-hidden
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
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
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  const [stackIdx, setStackIdx] = useState(0);
  const [presetKey, setPresetKey] = useState<(typeof DEMO_PRESETS)[number]["key"]>("water");
  const [customTheme, setCustomTheme] = useState("每日喝水打卡");
  const [isCompiling, setIsCompiling] = useState(false);
  const [simCups, setSimCups] = useState(5);
  const [confettiBurst, setConfettiBurst] = useState(0);
  const [simAccentIdx, setSimAccentIdx] = useState(0);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const compileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const [hoveredModel, setHoveredModel] = useState<string | null>(null);

  const [activeStep, setActiveStep] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [demoViewport, setDemoViewport] = useState<"desktop" | "mobile">("desktop");
  const [stepCopied, setStepCopied] = useState(false);
  const [sanitized, setSanitized] = useState(true);
  const [stageMouse, setStageMouse] = useState({ x: 0, y: 0, active: false });

  const [bentoRedacted, setBentoRedacted] = useState(false);
  const [scrambleText, setScrambleText] = useState("sk-9f8a7b6c4e2d");
  const scrambleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(id);
  }, [autoPlay]);

  useEffect(() => {
    return () => {
      if (compileTimerRef.current) clearTimeout(compileTimerRef.current);
      if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
    };
  }, []);

  function triggerMagicCompile() {
    setIsCompiling(true);
    if (compileTimerRef.current) clearTimeout(compileTimerRef.current);
    compileTimerRef.current = setTimeout(() => {
      setIsCompiling(false);
    }, 560);
  }

  function handleSwitchStack(idx: number) {
    if (idx === stackIdx) return;
    setStackIdx(idx);
    triggerMagicCompile();
  }

  function handleSelectPreset(preset: (typeof DEMO_PRESETS)[number]) {
    setPresetKey(preset.key);
    setCustomTheme(preset.theme);
    triggerMagicCompile();
  }

  function handleCustomThemeChange(nextVal: string) {
    setCustomTheme(nextVal);
    triggerMagicCompile();
  }

  function handleMiniWidgetAction() {
    if (presetKey === "water") {
      setSimCups((prev) => {
        const next = prev >= 8 ? 1 : prev + 1;
        if (next === 8) {
          setConfettiBurst((k) => k + 1);
        }
        return next;
      });
    } else {
      setSimAccentIdx((i) => (i + 1) % 3);
    }
  }

  function startBentoScramble() {
    if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
    let ticks = 0;
    scrambleTimerRef.current = setInterval(() => {
      ticks += 1;
      if (ticks >= 6) {
        if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
        setBentoRedacted(true);
        return;
      }
      const rand = Array.from(
        { length: 14 },
        () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
      ).join("");
      setScrambleText(rand);
    }, 42);
  }

  function resetBentoScramble() {
    if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
    setBentoRedacted(false);
    setScrambleText("sk-9f8a7b6c4e2d");
  }

  const currentStack = DEMO_STACKS[stackIdx] ?? DEMO_STACKS[0];
  const currentPreset = DEMO_PRESETS.find((p) => p.key === presetKey) ?? DEMO_PRESETS[0];
  const displayTheme = customTheme.trim() || currentPreset.theme;
  const isGoalReached = presetKey === "water" && simCups === 8;

  const ACCENT_PALETTES = [
    {
      pill: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30",
      bar: "from-[#4F46E5] via-sky-500 to-[#06B6D4] dark:from-[#38BDF8] dark:via-indigo-400 dark:to-[#06B6D4]",
    },
    {
      pill: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30",
      bar: "from-cyan-500 via-sky-500 to-indigo-500",
    },
    {
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30",
      bar: "from-emerald-500 via-teal-400 to-cyan-400",
    },
  ];
  const palette = ACCENT_PALETTES[simAccentIdx % ACCENT_PALETTES.length];

  const resolvedDemoPrompt = `用 ${currentStack.agent} + ${currentStack.model} 做一个「${displayTheme}」轻量网页，简洁卡片风，数据存在浏览器里，手机和电脑打开都要排版精致。`;

  async function handleCopyDemoPrompt() {
    try {
      await navigator.clipboard.writeText(resolvedDemoPrompt);
      setCopiedDemo(true);
      setTimeout(() => setCopiedDemo(false), 2000);
    } catch {}
  }

  function handleStageMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setStageMouse({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  const doubledAgents = [...marqueeAgents, ...marqueeAgents];
  const doubledModels = [...marqueeModels, ...marqueeModels];
  const barPercent =
    presetKey === "water"
      ? Math.min(100, Math.round((simCups / 8) * 100))
      : presetKey === "payday"
        ? 80
        : 66;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top Sticky Frosted Glass Header + Theme Switcher + Reading Progress Bar */}
      <header
        className={`sticky top-0 z-40 border-b border-[var(--border)] backdrop-blur-xl transition-all duration-300 ${
          isScrolled ? "shadow-card" : ""
        }`}
        style={{ background: "var(--surface-glass)" }}
      >
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4">
          <BrandLogo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
            <Link
              href="/explore"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--dim)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              作品广场
            </Link>
            <Link
              href="/submit"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--dim)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              投稿工坊
            </Link>
            <Link
              href="/collections"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--dim)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              我的收藏与草稿
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)] md:hidden"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              我的
            </Link>
            <Link
              href="/explore"
              className="group hover-shadow-brand relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] sm:text-sm"
            >
              <span
                className="btn-shimmer-layer pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%]"
                aria-hidden
              />
              <span className="relative">进入广场</span>
              <ArrowRight
                className="relative h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>

        {/* Hairline reading progress bar */}
        <div className="h-[2px] w-full bg-transparent" aria-hidden>
          <div
            className="h-full bg-gradient-to-r from-[#4F46E5] via-[#06B6D4] to-[#38BDF8] transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Crisp #F5F7FA / #09090B Canvas + Elevated Floating AI Magic Box */}
        <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
          <div className="bg-tech-grid pointer-events-none absolute inset-0" aria-hidden />
          {/* Ambient soft cyan-indigo orbs */}
          <div
            className="animate-aurora pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#4F46E5]/10 blur-3xl dark:bg-[#38BDF8]/14"
            aria-hidden
          />
          <div
            className="animate-aurora-delayed pointer-events-none absolute -right-20 top-10 h-96 w-96 rounded-full bg-[#06B6D4]/12 blur-3xl dark:bg-[#4F46E5]/16"
            aria-hidden
          />

          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12 lg:py-20">
            {/* Hero Left Copy */}
            <div className="animate-fade-up">
              <div className="shadow-card inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>无界造物 WUJIE · 2026 AI 作品体验与复现平台</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl lg:text-[46px] lg:leading-[1.16]">
                试玩普通人用 AI 做的
                <br />
                <span className="text-tech-gradient">真实有趣作品</span>，
                <br />
                顺手把做法抄回家
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--dim)] sm:text-base">
                不需要懂代码，也不用折腾复杂配置。直接体验网页、微信小程序与手机 App，按{" "}
                <strong className="font-semibold text-[var(--text)]">Agent 工具</strong> 与{" "}
                <strong className="font-semibold text-[var(--text)]">2026 最新大模型</strong>{" "}
                平级检索，改几个词就能复现出你的专属版本。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/explore"
                  className="group hover-shadow-brand relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]"
                >
                  <span
                    className="btn-shimmer-layer pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%]"
                    aria-hidden
                  />
                  <Compass className="relative h-4 w-4" aria-hidden />
                  <span className="relative">浏览作品广场</span>
                  <ArrowRight
                    className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/submit"
                  className="shadow-card hover-shadow-card inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  投稿我的作品
                </Link>
              </div>

              {/* Count-up Catalog Metrics */}
              <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
                <div className="shadow-card hover-shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 transition-all hover:-translate-y-0.5">
                  <div className="text-lg font-bold tracking-tight text-[var(--text)] tabular-nums">
                    <CountUp target={agentCount} suffix="+" />
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">主流 Agent 工具</div>
                </div>
                <div className="shadow-card hover-shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 transition-all hover:-translate-y-0.5">
                  <div className="text-lg font-bold tracking-tight text-[var(--text)] tabular-nums">
                    <CountUp target={modelCount} suffix="+" />
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">2026 国产+海外模型</div>
                </div>
                <div className="shadow-card hover-shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 transition-all hover:-translate-y-0.5">
                  <div className="text-lg font-bold tracking-tight text-[var(--text)] tabular-nums">
                    <CountUp target={workTypeCount} suffix=" 种" />
                  </div>
                  <div className="text-[11px] text-[var(--dim)]">多端作品形态</div>
                </div>
              </div>
            </div>

            {/* Hero Right — "AI 造物魔法盒" with 10% Cyan-Indigo Ambient Glass Halo */}
            <div className="animate-fade-up relative" style={{ animationDelay: "90ms" }}>
              {/* Dedicated 10% cyan-indigo diffused ambient glow behind demo box */}
              <div
                className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-[#4F46E5]/12 via-[#06B6D4]/10 to-[#38BDF8]/12 blur-2xl dark:from-[#38BDF8]/16 dark:via-[#4F46E5]/14 dark:to-[#06B6D4]/12"
                aria-hidden
              />

              <div
                className={`relative rounded-[18px] p-[2px] transition-all duration-300 ${
                  isCompiling ? "magic-box-border-active" : "magic-box-border"
                }`}
              >
                <div className="shadow-card overflow-hidden rounded-[16px] bg-[var(--surface)]">
                  {/* Window chrome */}
                  <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
                    <div className="flex items-center gap-1.5" aria-hidden>
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-300 ${
                        isCompiling
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <Terminal
                        className={`h-3 w-3 ${
                          isCompiling ? "animate-pulse text-[var(--brand)]" : "text-[var(--brand)]"
                        }`}
                        aria-hidden
                      />
                      <span>{isCompiling ? "AI 魔法盒 · 正在实时编译…" : "互动演示 · AI 造物魔法盒"}</span>
                    </div>
                    <Link
                      href={`/explore?agent=${encodeURIComponent(currentStack.agent)}&model=${encodeURIComponent(currentStack.model)}`}
                      className="text-[11px] font-semibold text-[var(--dim)] transition-colors hover:text-[var(--text)]"
                    >
                      搜同款 →
                    </Link>
                  </div>

                  <div className="space-y-4 p-4 sm:p-5">
                    {/* Stack Switcher */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--dim)]">
                        <span>1. 切换 Agent × 具体模型组合</span>
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-sky-500/15 dark:text-sky-300">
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
                              onClick={() => handleSwitchStack(idx)}
                              className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-all duration-200 active:scale-[0.98] ${
                                active
                                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                  : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <span className="truncate">{st.agent.split(" ")[0]}</span>
                              <span
                                className={`truncate font-mono text-[10px] ${
                                  active ? "opacity-75" : "text-[var(--dim)]"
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
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                          2. 替换关键词{" "}
                          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-amber-900 dark:bg-amber-400/20 dark:text-amber-300">
                            {"{{主题}}"}
                          </code>
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {DEMO_PRESETS.map((p) => (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() => handleSelectPreset(p)}
                              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-all active:scale-95 ${
                                presetKey === p.key && customTheme === p.theme
                                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:text-[var(--text)]"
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
                        onChange={(e) => handleCustomThemeChange(e.target.value)}
                        maxLength={24}
                        aria-label="自定义演示主题"
                        placeholder="输入你想做的小工具名称…"
                        className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:focus:ring-[#38BDF8]/20"
                      />

                      <div className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        用 <span className="font-semibold text-[var(--text)]">{currentStack.agent}</span>{" "}
                        + <span className="font-semibold text-[var(--text)]">{currentStack.model}</span>{" "}
                        做一个「
                        <mark className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-950 dark:bg-amber-400/20 dark:text-amber-200">
                          {displayTheme}
                        </mark>
                        」轻量网页，简洁卡片风，数据存在浏览器里，手机和电脑打开都要排版精致。
                      </div>
                    </div>

                    {/* Live Interactive Output Card with Blur-in, Water Wave & Confetti */}
                    <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
                      <MiniConfetti burstKey={confettiBurst} />

                      {isCompiling ? (
                        <div
                          className="pointer-events-none absolute inset-0 z-10 bg-[var(--surface)]/65 backdrop-blur-[2px]"
                          aria-hidden
                        >
                          <div className="mx-3.5 mt-4 space-y-2.5">
                            <div className="h-3 w-1/3 animate-pulse rounded bg-[var(--surface-alt)]" />
                            <div className="h-6 w-1/2 animate-pulse rounded bg-indigo-500/15 dark:bg-sky-400/20" />
                            <div className="h-2.5 w-full animate-pulse rounded-full bg-[var(--surface-alt)]" />
                          </div>
                        </div>
                      ) : null}

                      <div
                        className={`transition-all duration-300 ${
                          isCompiling
                            ? "scale-[0.985] opacity-60 blur-[4px]"
                            : "scale-100 opacity-100 blur-0"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${palette.pill}`}
                            >
                              <Droplets className="h-3 w-3" aria-hidden />
                              实时效果
                            </span>
                            <span className="truncate text-xs font-bold text-[var(--text)]">
                              {displayTheme}
                            </span>
                            {isGoalReached ? (
                              <span className="animate-pop-in inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                🎉 今日达标
                              </span>
                            ) : null}
                          </div>

                          <button
                            type="button"
                            onClick={handleMiniWidgetAction}
                            className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] transition-all hover:border-[var(--brand)] active:scale-95"
                          >
                            {isGoalReached ? "再来一轮" : currentPreset.actionLabel}
                          </button>
                        </div>

                        <div className="mt-3 flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-1 text-2xl font-bold tracking-tight text-[var(--text)]">
                            <RollingNumber
                              value={presetKey === "water" ? simCups : currentPreset.metric}
                            />
                            <span className="text-sm font-semibold text-[var(--dim)]">
                              {currentPreset.unit}
                            </span>
                          </div>
                          <span className="text-[11px] text-[var(--dim)]">
                            {presetKey === "water"
                              ? isGoalReached
                                ? "已完成 100% · 太棒啦！"
                                : `已完成 ${barPercent}% · 点满 8 杯有彩蛋`
                              : currentPreset.sub}
                          </span>
                        </div>

                        {/* Water-wave animated progress bar */}
                        <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[var(--surface-alt)] shadow-inner">
                          <div
                            className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${palette.bar}`}
                            style={{ width: `${barPercent}%` }}
                          >
                            <svg
                              viewBox="0 0 200 16"
                              preserveAspectRatio="none"
                              className="animate-water-wave pointer-events-none absolute inset-y-0 left-0 h-full w-[200%] opacity-40"
                              aria-hidden
                            >
                              <path
                                d="M0 8 Q 25 2, 50 8 T 100 8 T 150 8 T 200 8 L 200 16 L 0 16 Z"
                                fill="#ffffff"
                              />
                            </svg>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5">
                          <span className="text-[11px] text-[var(--dim)]">
                            作品详情页支持一键改词与整套复制
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyDemoPrompt}
                            className="hover-shadow-brand inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] active:scale-95"
                          >
                            {copiedDemo ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400 dark:text-emerald-700" />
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
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DUAL-TRACK INFINITE MARQUEE — Edge Feathering + Hover Spotlight & Sibling Dimming */}
        <section className="border-b border-[var(--border)] bg-[var(--surface-subtle)] py-9">
          <div className="mx-auto mb-5 flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                ECOSYSTEM
              </span>
              <span className="h-3.5 w-px bg-[var(--border)]" aria-hidden />
              <span className="text-sm font-bold text-[var(--text)]">
                悬停暂停聚焦，点击任意 Agent 或 2026 模型直达广场
              </span>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dim)] transition-colors hover:text-[var(--text)]"
            >
              打开完整平级筛选器
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="marquee-mask space-y-3 overflow-hidden py-1">
            {/* Row 1: Agents moving left */}
            <div
              className="flex w-max gap-2.5 animate-marquee-left"
              style={{ animationPlayState: hoveredAgent ? "paused" : "running" }}
              onMouseLeave={() => setHoveredAgent(null)}
            >
              {doubledAgents.map((agent, idx) => {
                const isThisHovered = hoveredAgent === agent;
                const isDimmed = hoveredAgent !== null && !isThisHovered;
                return (
                  <Link
                    key={`a-${idx}-${agent}`}
                    href={`/explore?agent=${encodeURIComponent(agent)}`}
                    onMouseEnter={() => setHoveredAgent(agent)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      isThisHovered
                        ? "-translate-y-0.5 scale-[1.03] border-[#4F46E5] bg-[var(--surface)] text-[var(--text)] shadow-[0_10px_28px_-8px_rgba(79,70,229,0.35)] dark:border-[#38BDF8] dark:shadow-[0_10px_28px_-8px_rgba(56,189,248,0.4)]"
                        : isDimmed
                          ? "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] opacity-45"
                          : "shadow-card border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <Bot
                      className={`h-3.5 w-3.5 transition-colors ${
                        isThisHovered ? "text-[var(--brand)]" : "opacity-55"
                      }`}
                      aria-hidden
                    />
                    <span>{agent}</span>
                  </Link>
                );
              })}
            </div>

            {/* Row 2: 2026 Models moving right */}
            <div
              className="flex w-max gap-2.5 animate-marquee-right"
              style={{ animationPlayState: hoveredModel ? "paused" : "running" }}
              onMouseLeave={() => setHoveredModel(null)}
            >
              {doubledModels.map((m, idx) => {
                const isThisHovered = hoveredModel === m.name;
                const isDimmed = hoveredModel !== null && !isThisHovered;
                const glowClass =
                  m.region === "domestic"
                    ? "border-[#4F46E5] shadow-[0_10px_28px_-8px_rgba(79,70,229,0.35)] dark:border-[#38BDF8] dark:shadow-[0_10px_28px_-8px_rgba(56,189,248,0.4)]"
                    : "border-[#06B6D4] shadow-[0_10px_28px_-8px_rgba(6,182,212,0.35)] dark:border-indigo-400 dark:shadow-[0_10px_28px_-8px_rgba(129,140,248,0.4)]";
                return (
                  <Link
                    key={`m-${idx}-${m.name}`}
                    href={`/explore?model=${encodeURIComponent(m.name)}`}
                    onMouseEnter={() => setHoveredModel(m.name)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      isThisHovered
                        ? `-translate-y-0.5 scale-[1.03] bg-[var(--surface)] text-[var(--text)] ${glowClass}`
                        : isDimmed
                          ? "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] opacity-45"
                          : "shadow-card border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        m.region === "domestic"
                          ? "bg-[#4F46E5] dark:bg-[#38BDF8]"
                          : "bg-[#06B6D4] dark:bg-indigo-400"
                      }`}
                      aria-hidden
                    />
                    <Cpu
                      className={`h-3.5 w-3.5 transition-colors ${
                        isThisHovered ? "text-[var(--brand)]" : "opacity-55"
                      }`}
                      aria-hidden
                    />
                    <span>{m.name}</span>
                    {m.vision ? <Eye className="h-3 w-3 opacity-45" aria-hidden /> : null}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTERACTIVE 3-STEP STAGE — Auto Carousel + Spring Device Morph + Interactive Dot Grid */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                HOW IT WORKS
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                三步玩转无界造物
              </h2>
              <p className="mt-1.5 text-sm text-[var(--dim)]">
                自动演示完整流程，点选任意步骤即可锁定细看并亲手操作右侧体验台。
              </p>
            </div>

            {!autoPlay ? (
              <button
                type="button"
                onClick={() => setAutoPlay(true)}
                className="shadow-card inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand)] hover:text-[var(--text)]"
              >
                <Play className="h-3 w-3" aria-hidden />
                恢复自动轮播
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--dim)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--brand)]" aria-hidden />
                自动轮播中 · 点击步骤可锁定
              </span>
            )}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
            {/* Step Tabs with 6s Auto-Progress Line */}
            <div className="space-y-3">
              {STEP_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeStep === item.id;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      setActiveStep(item.id);
                      setAutoPlay(false);
                    }}
                    aria-pressed={active}
                    className={`relative flex w-full items-start gap-3.5 overflow-hidden rounded-xl border p-4 text-left transition-all duration-250 ${
                      active
                        ? "shadow-card border-[var(--brand)] bg-[var(--surface)]"
                        : "border-[var(--border)] bg-[var(--surface)]/75 hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--text)]">{item.title}</span>
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            active ? "text-[var(--brand)]" : "text-[var(--dim)]"
                          }`}
                        >
                          STEP {item.step}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                        {item.desc}
                      </p>
                    </div>

                    {active ? (
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-[var(--surface-alt)]"
                        aria-hidden
                      >
                        <div
                          key={`progress-${activeStep}-${autoPlay ? "auto" : "locked"}`}
                          className={`h-full bg-gradient-to-r from-[#4F46E5] via-[#06B6D4] to-[#38BDF8] ${
                            autoPlay ? "animate-step-fill" : "w-full"
                          }`}
                        />
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Interactive Mouse-Illuminated Dot-Grid Workbench */}
            <div
              onMouseMove={handleStageMouseMove}
              onMouseLeave={() => setStageMouse((prev) => ({ ...prev, active: false }))}
              className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-5 sm:p-6"
            >
              <div className="bg-dot-grid pointer-events-none absolute inset-0" aria-hidden />
              <div
                className="bg-dot-grid-glow pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: stageMouse.active ? 0.9 : 0,
                  maskImage: `radial-gradient(210px circle at ${stageMouse.x}px ${stageMouse.y}px, black, transparent)`,
                  WebkitMaskImage: `radial-gradient(210px circle at ${stageMouse.x}px ${stageMouse.y}px, black, transparent)`,
                }}
                aria-hidden
              />

              <div className="relative z-10 flex h-full flex-col justify-between">
                {activeStep === 0 ? (
                  <div className="flex h-full flex-col">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="shadow-card rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]">
                        互动演示 · 平滑形变双端体验台
                      </span>
                      <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDemoViewport("desktop");
                            setAutoPlay(false);
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            demoViewport === "desktop"
                              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                              : "text-[var(--dim)] hover:text-[var(--text)]"
                          }`}
                        >
                          <Monitor className="h-3.5 w-3.5" aria-hidden />
                          电脑视图
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDemoViewport("mobile");
                            setAutoPlay(false);
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            demoViewport === "mobile"
                              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                              : "text-[var(--dim)] hover:text-[var(--text)]"
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" aria-hidden />
                          手机框
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-1 items-center justify-center">
                      <div
                        className={`shadow-card overflow-hidden bg-[var(--surface)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          demoViewport === "mobile"
                            ? "w-[244px] rounded-[34px] border-[7px] border-[#0F172A] px-4 pb-3 pt-2.5 dark:border-slate-700"
                            : "w-full rounded-xl border border-[var(--border)] p-5"
                        }`}
                      >
                        <div
                          className={`mx-auto flex justify-center overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            demoViewport === "mobile" ? "mb-3 h-4 opacity-100" : "mb-0 h-0 opacity-0"
                          }`}
                          aria-hidden
                        >
                          <div className="h-3.5 w-16 rounded-full bg-[#0F172A] dark:bg-slate-700" />
                        </div>

                        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                          <span className="truncate text-xs font-bold text-[var(--text)]">
                            极简番茄钟 · 试玩窗
                          </span>
                          <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            在线运行
                          </span>
                        </div>

                        <div
                          className={`flex transition-all duration-500 ${
                            demoViewport === "mobile"
                              ? "flex-col items-center py-4 text-center"
                              : "flex-row items-center justify-between py-5 text-left"
                          }`}
                        >
                          <div>
                            <div className="font-mono text-3xl font-bold tracking-tight text-[var(--text)]">
                              25:00
                            </div>
                            <p className="mt-1 text-[11px] text-[var(--dim)]">
                              {demoViewport === "mobile"
                                ? "手机端自适应排版预览"
                                : "宽屏直接试玩，无需下载安装包"}
                            </p>
                          </div>

                          <div
                            className={`flex gap-2 ${demoViewport === "mobile" ? "mt-4" : "mt-0"}`}
                          >
                            <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent-ink)]">
                              开始专注
                            </span>
                            <span className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                              重置
                            </span>
                          </div>
                        </div>

                        <div
                          className={`mx-auto flex justify-center overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            demoViewport === "mobile" ? "mt-2 h-2 opacity-100" : "mt-0 h-0 opacity-0"
                          }`}
                          aria-hidden
                        >
                          <div className="h-1 w-20 rounded-full bg-[var(--border-strong)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeStep === 1 ? (
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="shadow-card rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]">
                        互动演示 · 配方变量高亮与一键复制
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setStepCopied(true);
                          setAutoPlay(false);
                          setTimeout(() => setStepCopied(false), 1800);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] active:scale-95"
                      >
                        {stepCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-700" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {stepCopied ? "已复制整套步骤" : "一键复制全部步骤"}
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div className="shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
                            第 1 步 · 搭出初版
                          </span>
                          <span className="font-bold text-[var(--text)]">先做出核心界面与本地保存</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          帮我做一个「
                          <mark className="rounded bg-amber-100 px-1 py-0.5 font-semibold text-amber-950 dark:bg-amber-400/20 dark:text-amber-200">
                            {displayTheme}
                          </mark>
                          」网页，支持添加和删除卡片，刷新页面后数据保留在本地浏览器里。
                        </p>
                      </div>
                      <div className="shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
                            第 2 步 · 细节打磨
                          </span>
                          <span className="font-bold text-[var(--text)]">优化手机端显示与微动效</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          给每个操作加上轻微的过渡动画，并确保在微信内置浏览器和手机竖屏下按钮不遮挡。
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeStep === 2 ? (
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                        互动演示 · 聊天记录自动隐私脱敏
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSanitized((v) => !v);
                          setAutoPlay(false);
                        }}
                        className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] active:scale-95"
                      >
                        {sanitized ? "对比脱敏前原文" : "一键模拟自动脱敏"}
                      </button>
                    </div>

                    <div className="shadow-card rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                      <div className="text-[11px] font-semibold text-[var(--dim)]">
                        {sanitized
                          ? "脱敏后（安全整理，服务器不保存原文）"
                          : "粘贴的原始对话示例（含敏感信息）"}
                      </div>
                      <div className="mt-2.5 space-y-2.5 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                        <p>
                          我：先接上我的测试密钥{" "}
                          {sanitized ? (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30">
                              [已自动脱敏：API 密钥]
                            </span>
                          ) : (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
                              sk-demo-9f8a7b6c5d4e
                            </span>
                          )}{" "}
                          跑通接口。
                        </p>
                        <p>
                          我：页脚联系方式先放{" "}
                          {sanitized ? (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30">
                              [已自动脱敏：手机号]
                            </span>
                          ) : (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
                              13800138000
                            </span>
                          )}{" "}
                          和{" "}
                          {sanitized ? (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-sans font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30">
                              [已自动脱敏：邮箱]
                            </span>
                          ) : (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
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
          </div>
        </section>

        {/* ASYMMETRIC BENTO GRID (WHY WUJIE) — Living Micro-Demos + Spotlight Glowing Borders */}
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
            WHY WUJIE
          </div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            为普通人打磨的 AI 作品游乐场
          </h2>
          <p className="mt-1.5 text-sm text-[var(--dim)]">
            把鼠标滑过下方每张卡片，体验专为 AI 作品设计的细节巧思。
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Bento 1 (7 cols ~2fr): Magnetic Agent x Model Pairing */}
            <SpotlightCard className="lg:col-span-7" innerClassName="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
                    <Bot className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="rounded-full border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300">
                    平级架构 · 悬停吸合演示
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--text)]">
                  Agent 与具体模型平级自由组合
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                  不止按编程工具找，也按具体模型版本找。Trae、Cursor、Claude Code 与 DeepSeek-V4、Kimi-K3、MiniMax M4、GLM-5.3、Step 5 自由交叉筛选。
                </p>
              </div>

              <div className="mt-5 flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-5">
                <div className="flex items-center">
                  <span className="inline-flex -translate-x-4 -rotate-3 items-center gap-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:rotate-0 group-hover:rounded-r-none">
                    <Bot className="h-3.5 w-3.5 opacity-80" aria-hidden />
                    Trae
                  </span>
                  <span className="z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] font-bold text-[var(--dim)] shadow-2xs transition-all duration-500 group-hover:scale-110 group-hover:border-[var(--brand)] group-hover:bg-[var(--brand)] group-hover:text-white dark:group-hover:text-[#09090B]">
                    ×
                  </span>
                  <span className="inline-flex translate-x-4 rotate-3 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:rotate-0 group-hover:rounded-l-none group-hover:border-[var(--brand)]">
                    <Cpu className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden />
                    DeepSeek-V4-Pro
                  </span>
                </div>
              </div>
            </SpotlightCard>

            {/* Bento 2 (5 cols ~1fr): 5 Form Factors Fanned Dock */}
            <SpotlightCard className="lg:col-span-5" innerClassName="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
                    <Layers className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                    多端形态
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--text)]">覆盖 5 种日常作品形态</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                  网页、微信小程序、手机 App、浏览器小工具与桌面软件统一收录，手机电脑随时试玩。
                </p>
              </div>

              <div className="mt-5 grid grid-cols-5 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                {FORM_FACTORS.map((ff, i) => {
                  const Icon = ff.icon;
                  return (
                    <div
                      key={ff.label}
                      className="flex flex-col items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 text-center shadow-2xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[var(--brand)]"
                      style={{ transitionDelay: `${i * 45}ms` }}
                    >
                      <Icon className="h-3.5 w-3.5 text-[var(--text)]" aria-hidden />
                      <span className="text-[10px] font-medium text-[var(--dim)]">{ff.label}</span>
                    </div>
                  );
                })}
              </div>
            </SpotlightCard>

            {/* Bento 3 (5 cols ~1fr): Verified Real Works */}
            <SpotlightCard className="lg:col-span-5" innerClassName="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]">
                    <Sparkles className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                    真实可玩
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--text)]">
                  先审后发 · 拒绝虚构演示
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                  每件上架作品都有真实体验入口与可复现步骤，配方默认遵循 CC BY 4.0 协议开放学习。
                </p>
              </div>

              <div className="mt-5 space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                {["体验链接自动健康巡检", "附完整可改词复现步骤", "CC BY 4.0 开源配方共享"].map(
                  (label, i) => (
                    <div
                      key={label}
                      className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-all duration-300 group-hover:translate-x-1"
                      style={{ transitionDelay: `${i * 55}ms` }}
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      <span>{label}</span>
                    </div>
                  ),
                )}
              </div>
            </SpotlightCard>

            {/* Bento 4 (7 cols ~2fr): Live Matrix-Scramble Auto-Redaction */}
            <SpotlightCard
              className="lg:col-span-7"
              innerClassName="p-6 flex flex-col justify-between"
              onMouseEnterCard={startBentoScramble}
              onMouseLeaveCard={resetBentoScramble}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <ShieldCheck className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    隐私守护 · 悬停触发打码演示
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--text)]">
                  聊天记录自动脱敏 · 服务器不落盘
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">
                  投稿整理前自动识别并替换常见 API 密钥、手机号、邮箱与内网地址，安全无忧分享你的造物过程。
                </p>
              </div>

              <div
                onClick={() => (bentoRedacted ? resetBentoScramble() : startBentoScramble())}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (bentoRedacted) resetBentoScramble();
                    else startBentoScramble();
                  }
                }}
                className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 font-mono text-xs"
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--dim)]">
                  <span>sanitize.ts · 实时隐私拦截引擎</span>
                  <span className={bentoRedacted ? "font-semibold text-emerald-600 dark:text-emerald-400" : ""}>
                    {bentoRedacted ? "✓ 已自动加密替换" : "悬停或点击体验脱敏 →"}
                  </span>
                </div>
                <div className="mt-2.5 space-y-2 text-[var(--text-secondary)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[var(--dim)]">API_KEY:</span>
                    {bentoRedacted ? (
                      <span className="animate-pop-in inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" aria-hidden />
                        [已自动脱敏 · API 密钥]
                      </span>
                    ) : (
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
                        {scrambleText}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[var(--dim)]">PHONE:</span>
                    {bentoRedacted ? (
                      <span className="animate-pop-in inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" aria-hidden />
                        [已自动脱敏 · 手机号]
                      </span>
                    ) : (
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
                        138-0013-8000
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* HIGH-CONTRAST DEEP INDIGO-OBSIDIAN TECH FINALE CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] px-6 py-10 text-[#F8FAFC] shadow-[0_20px_50px_-20px_rgba(15,23,42,0.45)] dark:border-white/10 dark:bg-[#13141C] dark:shadow-[0_20px_50px_-18px_rgba(56,189,248,0.18)] sm:px-10 sm:py-12">
            <div className="bg-tech-grid-dark pointer-events-none absolute inset-0" aria-hidden />
            <div
              className="animate-aurora pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-[#4F46E5]/30 blur-3xl dark:bg-[#38BDF8]/22"
              aria-hidden
            />
            <div
              className="animate-aurora-delayed pointer-events-none absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-[#06B6D4]/25 blur-3xl dark:bg-[#4F46E5]/24"
              aria-hidden
            />

            <div className="relative z-10 flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-200 backdrop-blur-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden />
                  第一批真实作品正在征集中
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                  把你的 AI 灵感作品，放进广场第一排
                </h2>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  不论是 10 分钟做的生活小工具，还是打磨了一周的创意应用，贴入聊天记录就能快速生成展示页。
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
                <Link
                  href="/explore"
                  className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-[#F8FAFC] px-5 py-3 text-sm font-semibold text-[#0F172A] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-8px_rgba(56,189,248,0.45)] dark:bg-[#38BDF8] dark:text-[#09090B]"
                >
                  进入作品广场
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <Link
                  href="/submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-[#F8FAFC] backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-white/15"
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
