import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const SITE_URL = "https://wujie.coolmoli.online";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "无界造物 WUJIE — 可运行的 AI 应用广场与提示词配方",
    template: "%s | 无界造物 WUJIE",
  },
  description:
    "收录可直接运行的网页、小程序、App 与桌面工具。按 Agent 工具与模型版本交叉检索，替换几个参数，就能复现出你的版本。",
  keywords: [
    "无界造物",
    "WUJIE",
    "AI 应用广场",
    "提示词配方",
    "Vibe Coding",
    "Trae",
    "Cursor",
    "Claude Code",
    "DeepSeek",
    "Kimi",
    "GLM",
    "开源 AI 工具",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: SITE_URL,
    siteName: "无界造物 WUJIE",
    title: "无界造物 WUJIE — 可运行的 AI 应用广场与提示词配方",
    description:
      "只收录跑得起来的真实 AI 作品，支持在线试玩、按 Agent 与大模型版本交叉筛选、替换参数复现配方。",
    images: [{ url: "/icon.png", width: 256, height: 256, alt: "无界造物 WUJIE" }],
  },
  twitter: {
    card: "summary",
    title: "无界造物 WUJIE — 可运行的 AI 应用广场与提示词配方",
    description:
      "在线试玩真实 AI 作品，带走完整提示词配方。支持 Trae、Cursor、Claude Code 与 DeepSeek、Kimi、GLM 等自由筛选。",
    images: ["/icon.png"],
  },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('wujie_theme');if(t!=='dark'&&t!=='light'){t='light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased selection:bg-[var(--brand)] selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
