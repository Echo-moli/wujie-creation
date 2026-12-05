import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "无界造物 WUJIE — 普通人用 AI 做出来的好玩作品，附完整复现步骤",
  description:
    "面向国内普通人的 AI 作品体验馆与提示词配方库。直接试玩网页、微信小程序与手机 App，改几个词就能照着做出自己的版本。",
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
