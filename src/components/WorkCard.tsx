"use client";

import Link from "next/link";
import { AlertTriangle, Bookmark, Clock, Heart, Layers, Sparkles } from "lucide-react";
import { coverHue, formatCount, TYPE_LABEL } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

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
  const hue = coverHue(work.slug);
  const creatorSlug = work.authorHandle ? work.authorHandle.replace(/^@/, "") : null;
  const hasHealthWarn = work.health?.status === "degraded" || work.health?.status === "expired";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60">
      <Link
        href={`/work/${work.slug}`}
        className="relative flex h-36 flex-col justify-between p-4"
        style={{
          background: `linear-gradient(135deg, hsl(${hue} 42% 18%) 0%, hsl(${(hue + 40) % 360} 36% 11%) 100%)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)] backdrop-blur-sm">
              {work.badgeText}
            </span>
            {work.isLocalDraft ? (
              <span className="rounded-full border border-[var(--accent)]/50 bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                本地草稿
              </span>
            ) : null}
          </div>

          <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white/80">
            {TYPE_LABEL[work.type]}
          </span>
        </div>

        <div>
          <h3 className="line-clamp-1 text-base font-black tracking-tight text-white group-hover:text-[var(--accent)]">
            {work.title}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/70">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              {work.duration}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3" aria-hidden />
              {work.promptSteps.length} 步配方
            </span>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-3">
          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
            {work.summary}
          </p>

          {hasHealthWarn ? (
            <div className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              {work.health?.testFlightWarning ? "TestFlight 可能已过期" : "体验链接异常，可仍抄右侧配方"}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-1.5">
            {work.tools.map((tool) => (
              <span
                key={tool}
                className="rounded-md bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-bold text-[var(--text)]/90"
              >
                {tool}
              </span>
            ))}
            <span className="inline-flex items-center gap-0.5 rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--dim)]">
              <Sparkles className="h-2.5 w-2.5 text-[var(--accent)]" aria-hidden />
              {work.scene}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/70 pt-3">
          {creatorSlug && !work.isLocalDraft ? (
            <Link
              href={`/creator/${creatorSlug}`}
              className="truncate text-xs font-semibold text-[var(--dim)] hover:text-[var(--accent)]"
            >
              @{work.author}
            </Link>
          ) : (
            <span className="truncate text-xs font-semibold text-[var(--dim)]">
              @{work.author}
            </span>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleLike(work.id)}
              aria-pressed={liked}
              aria-label="点赞作品"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors hover:bg-[var(--surface-alt)]"
              style={{ color: liked ? "var(--coral)" : "var(--dim)" }}
            >
              <Heart className="h-3.5 w-3.5" fill={liked ? "currentColor" : "none"} aria-hidden />
              {formatCount(work.likes + (liked ? 1 : 0))}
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
              {formatCount(work.bookmarks + (bookmarked ? 1 : 0))}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}