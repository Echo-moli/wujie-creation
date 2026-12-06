import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "无界造物 WUJIE — 可运行的 AI 应用广场与提示词配方",
  description:
    "收录可直接运行的网页、小程序、App 与桌面工具。按 Agent 工具与模型版本交叉检索，替换几个参数，就能复现出你的版本。",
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
        {children}
      </body>
    </html>
  );
}
