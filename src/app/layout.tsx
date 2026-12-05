import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "无界造物 WUJIE — Vibe Coding 作品上手体验与 Prompt 实战配方库",
  description:
    "面向 AI 编程创作者的轻资产作品展示与可抄作业 Prompt 配方库。直接上手把玩网页、小程序、App 与插件，一键复制分步 Prompt 与规则文件。",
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