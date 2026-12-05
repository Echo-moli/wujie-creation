"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bookmark, Heart } from "lucide-react";
import { ExperienceStage } from "@/components/ExperienceStage";
import { PromptRecipePanel } from "@/components/PromptRecipePanel";
import { formatCount, loadLocalSet, saveLocalSet } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

const LIKES_KEY = "wujie_liked_ids";
const BOOKMARKS_KEY = "wujie_bookmarked_ids";

export function WorkDetailClient({
  work,
  nextSlug,
}: {
  work: WorkItem;
  nextSlug?: string;
}) {
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setLiked(loadLocalSet(LIKES_KEY).has(work.id));
    setBookmarked(loadLocalSet(BOOKMARKS_KEY).has(work.id));
  }, [work.id]);

  function toggleLike(forceOn = false) {
    const set = loadLocalSet(LIKES_KEY);
    const nextState = forceOn ? true : !set.has(work.id);
    if (nextState) set.add(work.id);
    else set.delete(work.id);
    saveLocalSet(LIKES_KEY, set);
    setLiked(nextState);
  }

  function toggleBookmark() {
    const set = loadLocalSet(BOOKMARKS_KEY);
    const nextState = !set.has(work.id);
    if (nextState) set.add(work.id);
    else set.delete(work.id);
    saveLocalSet(BOOKMARKS_KEY, set);
    setBookmarked(nextState);
  }

  const likeCount = work.likes + (liked ? 1 : 0);
  const bookmarkCount = work.bookmarks + (bookmarked ? 1 : 0);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/icon.webp"
                alt="无界造物"
                width={28}
                height={28}
                className="h-7 w-7 rounded-lg border border-[var(--border)] object-cover"
              />
              <span className="text-sm font-black tracking-tight">无界造物 WUJIE</span>
            </Link>
            {work.isLocalDraft ? (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                本地预览（仅当前浏览器可见）
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleLike(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold"
              style={{ color: liked ? "var(--coral)" : "var(--text)" }}
            >
              <Heart className="h-3.5 w-3.5" fill={liked ? "currentColor" : "none"} aria-hidden />
              {likeCount > 0 ? formatCount(likeCount) : "赞"}
            </button>

            <button
              type="button"
              onClick={toggleBookmark}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold"
              style={{ color: bookmarked ? "var(--accent)" : "var(--text)" }}
            >
              <Bookmark className="h-3.5 w-3.5" fill={bookmarked ? "currentColor" : "none"} aria-hidden />
              {bookmarkCount > 0 ? formatCount(bookmarkCount) : "收藏"}
            </button>

            {nextSlug ? (
              <Link
                href={`/work/${nextSlug}`}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
              >
                看下一个
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.85fr)]">
        <ExperienceStage
          work={work}
          nextSlug={nextSlug}
          onLikeFromReturn={() => toggleLike(true)}
        />
        <PromptRecipePanel work={work} />
      </main>
    </div>
  );
}