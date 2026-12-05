"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronLeft, ExternalLink, Sparkles, Trash2 } from "lucide-react";
import {
  buildGitHubSubmissionUrl,
  deleteLocalDraft,
  loadLocalDrafts,
} from "@/lib/repository";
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

  const allWorks = [...drafts, ...works];
  const bookmarkedWorks = allWorks.filter((w) => bookmarkedIds.has(w.id));

  function handleRemoveDraft(slug: string) {
    setDrafts(deleteLocalDraft(slug));
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold hover:border-[var(--accent)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            返回发现广场
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            新建作品配方
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-black">我的本地投稿草稿（{drafts.length}）</h1>
            <span className="text-xs text-[var(--dim)]">仅保存在当前浏览器，可随时提交 GitHub 入库</span>
          </div>

          {drafts.length === 0 ? (
            <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center text-xs text-[var(--dim)]">
              还没有本地草稿。去{" "}
              <Link href="/submit" className="font-bold text-[var(--accent)] underline">
                投稿工坊
              </Link>{" "}
              粘贴一段 AI 对话试试一键提炼配方！
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {drafts.map((draft) => (
                <div
                  key={draft.slug}
                  className="flex flex-col justify-between rounded-[var(--radius)] border border-[var(--accent)]/35 bg-[var(--surface)] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-bold text-[var(--accent)]">
                        本地草稿 · {TYPE_LABEL[draft.type]}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDraft(draft.slug)}
                        aria-label="删除草稿"
                        className="text-[var(--dim)] hover:text-[var(--coral)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <Link
                      href={`/work/${draft.slug}`}
                      className="mt-2.5 block text-base font-black hover:text-[var(--accent)]"
                    >
                      {draft.title}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{draft.summary}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/70 pt-3 text-xs">
                    <Link href={`/work/${draft.slug}`} className="font-bold text-[var(--accent)]">
                      打开预览 →
                    </Link>
                    <a
                      href={buildGitHubSubmissionUrl(draft)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--dim)] hover:text-[var(--text)]"
                    >
                      提交 GitHub 入库
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-lg font-black">我收藏的实战配方（{bookmarkedWorks.length}）</h2>
          </div>

          {bookmarkedWorks.length === 0 ? (
            <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-8 text-center text-xs text-[var(--dim)]">
              暂无收藏，在发现广场或详情页点击书签图标即可收藏配方。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bookmarkedWorks.map((work) => (
                <Link
                  key={work.slug}
                  href={`/work/${work.slug}`}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/60"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--dim)]">
                    <span className="font-bold text-[var(--accent)]">{TYPE_LABEL[work.type]}</span>
                    <span>{work.tools.join(" · ")}</span>
                  </div>
                  <h3 className="mt-2 text-base font-black">{work.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--dim)]">{work.summary}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}