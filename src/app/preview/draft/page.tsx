"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, FileWarning } from "lucide-react";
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-4 text-center text-[var(--text)]">
        <FileWarning className="h-10 w-10 text-[var(--coral)]" />
        <h1 className="text-xl font-black">没有找到这份本地草稿</h1>
        <p className="max-w-md text-xs text-[var(--dim)]">
          草稿只保存在你刚才编辑的这台设备浏览器里。如果你换了设备，可以重新去投稿工坊整理。
        </p>
        <div className="flex gap-2">
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            去投稿工坊
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-xs font-bold text-[var(--text)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            返回首页
          </Link>
        </div>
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