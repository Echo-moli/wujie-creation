"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  Bot,
  Clock,
  Cpu,
  Globe,
  Heart,
  Monitor,
  Puzzle,
  QrCode,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { coverHue, formatCount, TYPE_LABEL } from "@/lib/utils";
import type { WorkItem, WorkType } from "@/types/work";

export const TYPE_ICON: Record<WorkType, LucideIcon> = {
  web: Globe,
  miniprogram: QrCode,
  app: Smartphone,
  extension: Puzzle,
  desktop: Monitor,
};

export function WorkCard({
  work,
  liked,
  bookmarked,
  onToggleLike,
  onToggleBookmark,
}: {
  work: WorkItem;
  liked: boolean;
  bookmarked: boolean;
  onToggleLike: (id: number) => void;
  onToggleBookmark: (id: number) => void;
}) {
  const hue = coverHue(`${work.title}#${work.id}`);
  const Icon = TYPE_ICON[work.type] ?? Globe;
  const href = work.isLocalDraft
    ? `/preview/draft?slug=${encodeURIComponent(work.slug)}`
    : `/work/${work.slug}`;

  const likeCount = work.likes + (liked ? 1 : 0);
  const bookmarkCount = work.bookmarks + (bookmarked ? 1 : 0);

  return (
    <article className="group shadow-card hover-shadow-card flex flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]">
      <Link
        href={href}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-alt)]"
        aria-label={`体验作品：${work.title}`}
      >
        {work.coverUrl ? (
          <Image
            src={work.coverUrl}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="bg-dot-grid flex h-full w-full flex-col items-center justify-center gap-3 px-6 transition-transform duration-300 group-hover:scale-[1.02]"
            style={{
              backgroundColor: `hsl(${hue} 42% 50% / 0.08)`,
            }}
          >
            <div className="shadow-card flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <Icon className="h-5 w-5 text-[var(--text)]" aria-hidden />
            </div>
            <span className="line-clamp-1 text-center text-base font-bold tracking-tight text-[var(--text)]">
              {work.title}
            </span>
          </div>
        )}

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)]/92 px-2 py-0.5 text-[11px] font-semibold text-[var(--text)] backdrop-blur-xs">
          <Icon className="h-3 w-3 text-[var(--dim)]" aria-hidden />
          {TYPE_LABEL[work.type]}
        </span>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)]/92 px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] backdrop-blur-xs">
          {work.isLocalDraft ? (
            <>
              <Sparkles className="h-3 w-3 text-amber-500" aria-hidden />
              <span className="text-amber-600 dark:text-amber-300">本地草稿</span>
            </>
          ) : work.health?.status === "degraded" || work.health?.status === "expired" ? (
            <>
              <AlertTriangle className="h-3 w-3 text-amber-500" aria-hidden />
              <span className="text-amber-600 dark:text-amber-300">维护中</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3 text-[var(--brand)]" aria-hidden />
              {work.badgeText}
            </>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex max-w-[130px] items-center gap-1 truncate rounded-md bg-[var(--accent)] px-2 py-0.5 font-semibold text-[var(--accent-ink)]">
              <Bot className="h-3 w-3 shrink-0 opacity-80" aria-hidden />
              <span className="truncate">{work.tools[0] || "AI"}</span>
            </span>
            <span className="inline-flex max-w-[145px] items-center gap-1 truncate rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
              <Cpu className="h-3 w-3 shrink-0 text-[var(--dim)]" aria-hidden />
              <span className="truncate">{work.model}</span>
            </span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 text-[var(--dim)]">
              <Clock className="h-3 w-3" aria-hidden />
              {work.duration}
            </span>
          </div>

          <div className="mt-2.5 flex items-start justify-between gap-2">
            <Link
              href={href}
              className="line-clamp-1 text-[15px] font-bold tracking-tight text-[var(--text)] transition-colors hover:text-[var(--brand)]"
            >
              {work.title}
            </Link>
            <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--dim)]">
              {work.scene}
            </span>
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
            {work.summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
          {work.authorHandle && !work.isLocalDraft ? (
            <Link
              href={`/creator/${encodeURIComponent(work.authorHandle.replace(/^@/, ""))}`}
              className="truncate text-xs font-medium text-[var(--dim)] transition-colors hover:text-[var(--text)]"
            >
              {work.author}
            </Link>
          ) : (
            <span className="truncate text-xs font-medium text-[var(--dim)]">
              {work.author}
            </span>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleLike(work.id)}
              aria-pressed={liked}
              aria-label="点赞作品"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                liked
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                  : "text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              }`}
            >
              <Heart className="h-3.5 w-3.5" fill={liked ? "currentColor" : "none"} aria-hidden />
              {likeCount > 0 ? formatCount(likeCount) : "赞"}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(work.id)}
              aria-pressed={bookmarked}
              aria-label="收藏配方"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                bookmarked
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? "currentColor" : "none"} aria-hidden />
              {bookmarkCount > 0 ? formatCount(bookmarkCount) : "收藏"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
