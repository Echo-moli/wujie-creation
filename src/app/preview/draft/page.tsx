"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, FileWarning } from "lucide-react";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { WorkDetailClient } from "@/components/WorkDetailClient";
import { loadLocalDrafts } from "@/lib/repository";
import type { WorkItem } from "@/types/work";

function DraftPreviewInner() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") || "";
  const [draft, setDraft] = useState<WorkItem | null | undefined>(undefined);

  useEffect(() => {
    const drafts = loadLocalDrafts();
    const found = slug ? drafts.find((w) => w.slug === slug) ?? null : drafts[0] ?? null;
    setDraft(found);
  }, [slug]);

  if (draft === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--dim)]">
        正在打开本地草稿预览…
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
        <SubPageHeader badge="本地草稿预览" />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
              <FileWarning className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-[var(--text)]">没有找到这份本地草稿</h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              草稿只保存在你刚才编辑的这台设备浏览器里。如果你换了设备，可以重新去投稿工坊整理。
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                去投稿工坊
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                返回广场
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return <WorkDetailClient work={draft} />;
}

export default function DraftPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--dim)]">
          正在加载预览…
        </div>
      }
    >
      <DraftPreviewInner />
    </Suspense>
  );
}
