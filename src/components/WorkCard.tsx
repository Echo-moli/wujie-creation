"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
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
  const isWarm = work.type === "miniprogram" || work.type === "app";
  const href = work.isLocalDraft
    ? `/preview/draft?slug=${encodeURIComponent(work.slug)}`
    : `/work/${work.slug}`;

  const likeCount = work.likes + (liked ? 1 : 0);
  const bookmarkCount = work.bookmarks + (bookmarked ? 1 : 0);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--dim)]/50">
      <Link
        href={href}
        className="relative block aspect-[16/10] w-full overflow-hidden"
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
            className="flex h-full w-full flex-col items-center justify-center gap-2.5 px-5 transition-transform duration-300 group-hover:scale-[1.03]"
            style={{
              background: `radial-gradient(circle at 20% 20%, hsl(${(hue + 35) % 360} 75% 32% / 0.85), transparent 60%), linear-gradient(135deg, hsl(${hue} 62% 24%), hsl(${(hue + 52) % 360} 68% 11%))`,
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-black/25 backdrop-blur-sm">
              <Icon className="h-6 w-6 text-white/90" aria-hidden />
            </div>
            <span className="line-clamp-1 text-center text-lg font-extrabold tracking-tight text-white">
              {work.title}
            </span>
          </div>
        )}

        <span
          className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm"
          style={{
            background: isWarm ? "var(--coral)" : "var(--accent)",
            color: "#131503",
          }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
          {TYPE_LABEL[work.type]}
        </span>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
          {work.isLocalDraft ? (
            <>
              <Sparkles className="h-3 w-3 text-amber-300" aria-hidden />
              本地草稿
            </>
          ) : work.health?.status === "degraded" || work.health?.status === "expired" ? (
            <>
              <AlertTriangle className="h-3 w-3 text-amber-300" aria-hidden />
              链接维护中
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3 text-[var(--accent)]" aria-hidden />
              {work.badgeText}
            </>
          )}
        </span>

        <span className="absolute bottom-2.5 left-3 right-3 inline-flex w-fit max-w-[calc(100%-24px)] items-center gap-1.5 truncate rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <span className="truncate text-[var(--accent)]">{work.tools[0] || "AI"}</span>
          <span className="text-white/40">×</span>
          <span className="truncate">{work.model}</span>
          <span className="text-white/40">·</span>
          <span className="shrink-0 text-white/75">{work.duration}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={href}
              className="line-clamp-1 text-base font-extrabold text-[var(--text)] transition-colors hover:text-[var(--accent)]"
            >
              {work.title}
            </Link>
            <span className="shrink-0 rounded-md bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-medium text-[var(--dim)]">
              {work.scene}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--dim)]">
            {work.summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/70 pt-3">
          <div className="flex items-center gap-2 text-xs text-[var(--dim)]">
            <span className="font-semibold text-[var(--text)]/90">{work.author}</span>
            <span>·</span>
            <span>{work.promptSteps.length} 步教程</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleLike(work.id)}
              aria-pressed={liked}
              aria-label="给作品点赞"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors hover:bg-[var(--surface-alt)]"
              style={{ color: liked ? "var(--coral)" : "var(--dim)" }}
            >
              <Heart className="h-3.5 w-3.5" fill={liked ? "currentColor" : "none"} aria-hidden />
              {likeCount > 0 ? formatCount(likeCount) : "赞"}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(work.id)}
              aria-pressed={bookmarked}
              aria-label="收藏配方"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors hover:bg-[var(--surface-alt)]"
              style={{ color: bookmarked ? "var(--accent)" : "var(--dim)" }}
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