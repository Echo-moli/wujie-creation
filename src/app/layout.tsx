import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "无界造物 WUJIE — AI 应用作品体验与提示词复现平台",
  description:
    "收录可在线体验的 AI 应用作品与完整复现配方，支持按 Agent 工具、大模型版本、应用形态与使用场景检索。",
  icons: { icon: "/icon.webp" },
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
        {children}
      </body>
    </html>
  );
}
