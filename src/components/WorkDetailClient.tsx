"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Heart, Share2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ExperienceStage } from "@/components/ExperienceStage";
import { PromptRecipePanel } from "@/components/PromptRecipePanel";
import { ShareWorkModal } from "@/components/ShareWorkModal";
import { BrandLogo, SiteFooter } from "@/components/SiteChrome";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserNavMenu } from "@/components/UserNavMenu";
import { formatCount } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

export function WorkDetailClient({
  work,
  nextSlug,
}: {
  work: WorkItem;
  nextSlug?: string;
}) {
  const { likedIds, bookmarkedIds, toggleInteraction } = useAuth();
  const [shareOpen, setShareOpen] = useState(false);

  const liked = likedIds.has(work.id);
  const bookmarked = bookmarkedIds.has(work.id);

  const likeCount = work.likes + (liked ? 1 : 0);
  const bookmarkCount = work.bookmarks + (bookmarked ? 1 : 0);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <header
        className="sticky top-0 z-40 border-b border-[var(--border)] backdrop-blur-xl"
        style={{ background: "var(--surface-glass)" }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <BrandLogo compact />
            {work.isLocalDraft ? (
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
                本地预览（仅当前浏览器可见）
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {!work.isLocalDraft ? (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand)] hover:text-[var(--text)]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden />
                <span className="hidden sm:inline">分享海报</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => toggleInteraction(work.id, "like", false)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                liked
                  ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              }`}
            >
              <Heart className="h-3.5 w-3.5" fill={liked ? "currentColor" : "none"} aria-hidden />
              {likeCount > 0 ? formatCount(likeCount) : "赞"}
            </button>

            <button
              type="button"
              onClick={() => toggleInteraction(work.id, "bookmark", false)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                bookmarked
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? "currentColor" : "none"} aria-hidden />
              {bookmarkCount > 0 ? formatCount(bookmarkCount) : "收藏"}
            </button>

            {nextSlug ? (
              <Link
                href={`/work/${nextSlug}`}
                className="hidden items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-alt)] md:inline-flex"
              >
                看下一个
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}

            <UserNavMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 px-4 py-5 pb-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.85fr)]">
        <ExperienceStage
          work={work}
          nextSlug={nextSlug}
          onLikeFromReturn={() => toggleInteraction(work.id, "like", true)}
        />
        <PromptRecipePanel work={work} />
      </main>

      <ShareWorkModal work={work} open={shareOpen} onClose={() => setShareOpen(false)} />

      <SiteFooter />
    </div>
  );
}
