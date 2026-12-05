import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "无界造物 WUJIE — 普通人用 AI 做出来的好玩作品，附完整复现步骤",
  description:
    "面向国内普通人的 AI 作品体验馆与提示词配方库。直接试玩网页、微信小程序与手机 App，改几个词就能照着做出自己的版本。",
  icons: { icon: "/icon.webp" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
        {children}
      </body>
    </html>
  );
}