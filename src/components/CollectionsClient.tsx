"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, FileEdit, Plus, Trash2 } from "lucide-react";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { deleteLocalDraft, loadLocalDrafts } from "@/lib/repository";
import { loadLocalSet, TYPE_LABEL } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

const BOOKMARKS_KEY = "wujie_bookmarked_ids";

export function CollectionsClient({ works }: { works: WorkItem[] }) {
  const [drafts, setDrafts] = useState<WorkItem[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    setDrafts(loadLocalDrafts());
    setBookmarkedIds(loadLocalSet(BOOKMARKS_KEY));
  }, []);

  const bookmarkedWorks = works.filter((w) => bookmarkedIds.has(w.id));

  function handleDeleteDraft(slug: string) {
    setDrafts(deleteLocalDraft(slug));
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="我的收藏与草稿" activePage="collections" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">我的收藏与草稿</h1>
            <p className="mt-1 text-sm text-[var(--dim)]">
              当前保存在这台设备的浏览器里，方便你随时继续编辑或查看。
            </p>
          </div>

          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            新建投稿草稿
          </Link>
        </div>

        {/* Local Drafts Section */}
        <section className="mt-7 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <FileEdit className="h-4 w-4 text-[var(--dim)]" aria-hidden />
              <span>本地投稿草稿</span>
              <span className="rounded-md bg-[var(--surface-alt)] px-2 py-0.5 text-xs font-semibold text-[var(--dim)]">
                {drafts.length}
              </span>
            </div>
          </div>

          {drafts.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-8 text-center text-sm text-[var(--dim)]">
              还没有保存过草稿。去「投稿作品」粘贴你和 AI 的聊天记录试试吧！
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {drafts.map((draft) => (
                <div
                  key={draft.slug}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-semibold text-[var(--text)]">
                        {TYPE_LABEL[draft.type]}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(draft.slug)}
                        aria-label="删除草稿"
                        className="rounded-md p-1 text-[var(--dim)] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h2 className="mt-2.5 text-base font-bold text-[var(--text)]">{draft.title}</h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                      {draft.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                    <span className="text-[var(--dim)]">{draft.promptSteps.length} 步配方</span>
                    <Link
                      href={`/preview/draft?slug=${encodeURIComponent(draft.slug)}`}
                      className="font-semibold text-[var(--text)] hover:underline"
                    >
                      预览效果 →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bookmarked Works Section */}
        <section className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Bookmark className="h-4 w-4 text-[var(--dim)]" aria-hidden />
            <span>我收藏的配方</span>
            <span className="rounded-md bg-[var(--surface-alt)] px-2 py-0.5 text-xs font-semibold text-[var(--dim)]">
              {bookmarkedWorks.length}
            </span>
          </div>

          {bookmarkedWorks.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-8 text-center text-sm text-[var(--dim)]">
              还没有收藏作品。看到想照着做的作品时，点一下「收藏」就会出现在这里。
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {bookmarkedWorks.map((work) => (
                <Link
                  key={work.slug}
                  href={`/work/${work.slug}`}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 transition-colors hover:border-[var(--brand)] hover:bg-[var(--surface)]"
                >
                  <div className="inline-block rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                    {TYPE_LABEL[work.type]}
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[var(--text)]">{work.title}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                    {work.summary}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
