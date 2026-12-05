"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, ChevronLeft, FileEdit, Plus, Trash2 } from "lucide-react";
import { deleteLocalDraft, loadLocalDrafts } from "@/lib/repository";
import { loadLocalSet, TYPE_LABEL } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

const BOOKMARKS_KEY = "wujie_bookmarked_ids";

export function CollectionsClient({ works }: { works: WorkItem[] }) {
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());
  const [drafts, setDrafts] = useState<WorkItem[]>([]);

  useEffect(() => {
    setBookmarkedIds(loadLocalSet(BOOKMARKS_KEY));
    setDrafts(loadLocalDrafts());
  }, []);

  const bookmarkedWorks = works.filter((w) => bookmarkedIds.has(w.id));

  function handleDeleteDraft(slug: string) {
    setDrafts(deleteLocalDraft(slug));
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 text-[var(--text)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          返回首页
        </Link>

        <Link
          href="/submit"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
          style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          新建投稿草稿
        </Link>
      </div>

      <h1 className="mt-6 text-2xl font-black">我的收藏与草稿</h1>
      <p className="mt-1 text-xs text-[var(--dim)]">
        当前保存在这台设备的浏览器里，方便你随时继续编辑或查看。
      </p>

      <section className="mt-8">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <FileEdit className="h-4 w-4 text-[var(--accent)]" aria-hidden />
          本地投稿草稿（{drafts.length}）
        </div>

        {drafts.length === 0 ? (
          <div className="mt-3 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center text-sm text-[var(--dim)]">
            还没有保存过草稿。去「投稿作品」粘贴你和 AI 的聊天记录试试吧！
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {drafts.map((draft) => (
              <div
                key={draft.slug}
                className="flex flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-bold text-[var(--accent)]">
                      {TYPE_LABEL[draft.type]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(draft.slug)}
                      aria-label="删除草稿"
                      className="rounded-full p-1 text-[var(--dim)] hover:bg-[var(--surface-alt)] hover:text-[var(--coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h2 className="mt-2 text-base font-extrabold">{draft.title}</h2>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{draft.summary}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/60 pt-3 text-xs">
                  <span className="text-[var(--dim)]">{draft.promptSteps.length} 步配方</span>
                  <Link
                    href={`/preview/draft?slug=${encodeURIComponent(draft.slug)}`}
                    className="font-bold text-[var(--accent)] hover:underline"
                  >
                    预览效果 →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <Bookmark className="h-4 w-4 text-[var(--accent)]" aria-hidden />
          我收藏的配方（{bookmarkedWorks.length}）
        </div>

        {bookmarkedWorks.length === 0 ? (
          <div className="mt-3 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center text-sm text-[var(--dim)]">
            还没有收藏作品。看到想照着做的作品时，点一下「收藏」就会出现在这里。
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {bookmarkedWorks.map((work) => (
              <Link
                key={work.slug}
                href={`/work/${work.slug}`}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/50"
              >
                <div className="text-xs font-bold text-[var(--accent)]">{TYPE_LABEL[work.type]}</div>
                <h2 className="mt-1.5 text-base font-extrabold">{work.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{work.summary}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}