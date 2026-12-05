import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Bot,
  Compass,
  Cpu,
  Layers,
  PlayCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { BrandLogo, SiteFooter } from "@/components/SiteChrome";
import {
  ALL_AGENTS,
  ALL_MODELS,
  WORK_TYPE_OPTIONS,
} from "@/data/catalog";

const QUICK_AGENTS = [
  "Trae",
  "通义灵码",
  "豆包 MarsCode",
  "Cursor / Grok Build",
  "Antigravity",
  "Claude Code",
  "OpenClaw",
  "Lovable",
  "Bolt.new",
  "v0",
];

const QUICK_MODELS = [
  "DeepSeek-V4-Pro",
  "Kimi-K3",
  "MiniMax M4",
  "GLM-5.3",
  "Step 5",
  "Hy4 flash",
  "Claude Opus 5.5",
  "GPT-6.2 Astra",
  "Gemini 4 Neon",
  "Grok 4.7",
];

const STEPS = [
  {
    step: "01",
    icon: PlayCircle,
    title: "点开直接试玩",
    desc: "网页作品支持桌面与手机视图切换试玩，微信小程序提供官方码与微信口令，手机 App 与浏览器插件直达入口。",
  },
  {
    step: "02",
    icon: Wand2,
    title: "改几个词抄回家",
    desc: "每个作品都附带完整复现步骤。把提示词里的关键词换成你自己的想法，一键复制或下载文字版教程就能照着做。",
  },
  {
    step: "03",
    icon: Upload,
    title: "30 秒轻松投稿",
    desc: "把你和 AI 的聊天记录直接贴进投稿工坊，系统先自动脱敏隐私，再帮你整理成结构清晰的作品展示页。",
  },
];

const FEATURES = [
  {
    icon: Bot,
    title: "Agent 与具体模型平级分类",
    desc: "不止按工具分，也按具体模型版本分。无论你想看 Trae、Cursor、Claude Code，还是对比 DeepSeek-V4、Kimi-K3、MiniMax M4、GLM-5.3、Step 5 的实战效果，都能一键直达。",
  },
  {
    icon: Layers,
    title: "覆盖 5 种日常作品形态",
    desc: "网页作品、微信小程序、手机 App、浏览器小工具、桌面软件统一收录。好玩的想法不受载体限制，手机电脑都能逛。",
  },
  {
    icon: ShieldCheck,
    title: "聊天记录自动脱敏 · 不落盘",
    desc: "粘贴对话整理步骤前，系统自动识别并隐去常见 API 密钥、手机号、邮箱与内网地址，且服务器不保留你的原始聊天记录。",
  },
  {
    icon: Sparkles,
    title: "先审后发 · 只收真实可玩作品",
    desc: "拒绝空壳概念图与虚构演示数据，每一件上架作品都有真实体验入口与可复现步骤，配方默认遵循 CC BY 4.0 协议开放学习。",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 backdrop-blur-md">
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] sm:text-sm"
            >
              进入广场
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 pb-20 sm:py-12">
        {/* Hero Card */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="bg-dot-grid border-b border-[var(--border)] bg-[#fcfcfd] px-6 py-10 text-center sm:px-10 sm:py-14">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-zinc-800" aria-hidden />
              无界造物 WUJIE · 面向国内普通人的 AI 作品体验馆
            </div>

            <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl lg:text-[42px] lg:leading-[1.2]">
              试玩普通人用 AI 做的有趣作品，
              <br className="hidden sm:inline" />
              顺手把做法抄回家
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--dim)] sm:text-base">
              不需要懂代码，也不用折腾复杂环境。在这里直接体验网页、微信小程序与手机 App，按{" "}
              <strong className="font-semibold text-zinc-800">Agent 工具</strong> 与{" "}
              <strong className="font-semibold text-zinc-800">具体大模型</strong> 找到同款作品，改几个词就能做出你自己的版本。
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Compass className="h-4 w-4" aria-hidden />
                浏览作品广场
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-[var(--surface-alt)]"
              >
                <Plus className="h-4 w-4" aria-hidden />
                投稿我的作品
              </Link>
            </div>
          </div>

          {/* Factual Catalog Metrics Strip */}
          <div className="grid grid-cols-3 divide-x divide-[var(--border)] bg-white text-center">
            <div className="px-3 py-4 sm:py-5">
              <div className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
                {ALL_AGENTS.length}+
              </div>
              <div className="mt-0.5 text-xs text-[var(--dim)]">已收纳主流 Agent 工具</div>
            </div>
            <div className="px-3 py-4 sm:py-5">
              <div className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
                {ALL_MODELS.length}+
              </div>
              <div className="mt-0.5 text-xs text-[var(--dim)]">2026 国产与海外模型</div>
            </div>
            <div className="px-3 py-4 sm:py-5">
              <div className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
                {WORK_TYPE_OPTIONS.length} 种
              </div>
              <div className="mt-0.5 text-xs text-[var(--dim)]">网页 / 小程序 / App 等形态</div>
            </div>
          </div>
        </section>

        {/* 3-Step How It Works */}
        <section aria-labelledby="how-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="how-heading" className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
                三步玩转无界造物
              </h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                不管你是第一次用 AI 做小工具，还是想分享自己的灵感作品，都能直接上手。
              </p>
            </div>
            <Link
              href="/explore"
              className="hidden items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-900 sm:inline-flex"
            >
              直接去逛广场
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] text-zinc-900">
                      <Icon className="h-4 w-4" aria-hidden />
                    </div>
                    <span className="font-mono text-xs font-semibold text-zinc-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-zinc-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Jump by Agent & Model into /explore */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-tight text-zinc-900 sm:text-lg">
                按 Agent 或具体模型直达作品广场
              </h2>
              <p className="mt-1 text-xs text-[var(--dim)]">
                点击任意标签即可带着筛选条件进入广场，也可以自由组合搭配查找。
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-[var(--surface-alt)]"
            >
              查看全部分类
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--border)] bg-[#fafafa] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                <Bot className="h-3.5 w-3.5 text-zinc-600" aria-hidden />
                按热门 Agent 浏览
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_AGENTS.map((name) => (
                  <Link
                    key={name}
                    href={`/explore?agent=${encodeURIComponent(name)}`}
                    className="rounded-md border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                  >
                    {name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[#fafafa] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                <Cpu className="h-3.5 w-3.5 text-zinc-600" aria-hidden />
                按 2026 主力模型浏览
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_MODELS.map((name) => (
                  <Link
                    key={name}
                    href={`/explore?model=${encodeURIComponent(name)}`}
                    className="rounded-md border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                  >
                    {name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Core Highlights 2x2 */}
        <section aria-labelledby="features-heading">
          <h2 id="features-heading" className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
            为什么选择无界造物
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex items-start gap-3.5 rounded-[var(--radius)] border border-[var(--border)] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] text-zinc-800">
                    <Icon className="h-4 w-4" aria-hidden />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900">{feat.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Card */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white px-6 py-7 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row sm:text-left">
          <div>
            <h2 className="text-base font-bold text-zinc-900 sm:text-lg">
              准备好逛逛或分享你的第一个 AI 作品了吗？
            </h2>
            <p className="mt-1 text-xs text-[var(--dim)]">
              第一批真实作品正在征集中，欢迎占领作品广场第一排。
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-[var(--surface-alt)] sm:text-sm"
            >
              逛作品广场
            </Link>
            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden />
              去投稿工坊
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
