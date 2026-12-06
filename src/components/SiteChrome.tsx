import Image from "next/image";
import Link from "next/link";
import { Bookmark, Compass, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserNavMenu } from "@/components/UserNavMenu";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" title="返回无界造物首页">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <Image
          src="/icon.png"
          alt="无界造物 WUJIE"
          width={36}
          height={36}
          priority
          className="h-9 w-9 object-contain drop-shadow-[0_2px_6px_rgba(15,23,42,0.18)] dark:drop-shadow-[0_2px_10px_rgba(56,189,248,0.25)]"
        />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="text-[15px] font-bold tracking-tight text-[var(--text)]">
            无界造物
          </span>
          <span className="rounded border border-[var(--border)] bg-[var(--surface-alt)] px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--dim)]">
            WUJIE
          </span>
        </div>
        {!compact ? (
          <div className="hidden text-[11px] text-[var(--dim)] sm:block">
            AI 应用与提示词配方库
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export function SubPageHeader({
  badge,
  activePage,
}: {
  badge?: string;
  activePage?: "submit" | "collections";
}) {
  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border)] backdrop-blur-xl"
      style={{ background: "var(--surface-glass)" }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-3">
          <BrandLogo compact />
          {badge ? (
            <>
              <span className="hidden h-4 w-px bg-[var(--border)] sm:inline-block" aria-hidden />
              <span className="hidden text-xs font-medium text-[var(--dim)] sm:inline">
                {badge}
              </span>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
            <span className="hidden sm:inline">作品广场</span>
          </Link>

          {activePage !== "collections" ? (
            <Link
              href="/collections"
              className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)] md:inline-flex"
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
              我的收藏
            </Link>
          ) : null}

          {activePage !== "submit" ? (
            <Link
              href="/submit"
              className="hover-shadow-brand hidden items-center gap-1 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              提交作品
            </Link>
          ) : null}

          <UserNavMenu />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)] py-6 text-xs text-[var(--dim)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[var(--text)]">无界造物 WUJIE</span>
          <span aria-hidden>·</span>
          <span>可运行的 AI 应用与提示词配方库 · 提示词遵循 CC BY 4.0</span>
          <span aria-hidden>·</span>
          <a
            href="mailto:wjm86179@gmail.com"
            className="font-mono text-[var(--text-secondary)] transition-colors hover:text-[var(--brand)] hover:underline"
          >
            wjm86179@gmail.com
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="transition-colors hover:text-[var(--text)]">
            首页
          </Link>
          <Link href="/explore" className="transition-colors hover:text-[var(--text)]">
            作品广场
          </Link>
          <Link href="/profile" className="transition-colors hover:text-[var(--text)]">
            个人主页
          </Link>
          <Link href="/collections" className="transition-colors hover:text-[var(--text)]">
            我的收藏
          </Link>
          <Link href="/terms" className="transition-colors hover:text-[var(--text)]">
            用户协议
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-[var(--text)]">
            隐私政策
          </Link>
          <Link href="/submit" className="font-semibold text-[var(--text)] hover:underline">
            提交作品
          </Link>
        </div>
      </div>
    </footer>
  );
}
