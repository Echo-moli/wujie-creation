"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, FileWarning } from "lucide-react";
import { WorkDetailClient } from "@/components/WorkDetailClient";
import { loadLocalDrafts } from "@/lib/repository";
import type { WorkItem } from "@/types/work";

export function LocalDraftWorkResolver({
  slug,
  fallbackNextSlug,
}: {
  slug: string;
  fallbackNextSlug: string;
}) {
  const [draft, setDraft] = useState<WorkItem | null | undefined>(undefined);

  useEffect(() => {
    const found = loadLocalDrafts().find((w) => w.slug === slug) ?? null;
    setDraft(found);
  }, [slug]);

  if (draft === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--dim)]">
        正在加载作品配方…
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-4 text-center text-[var(--text)]">
        <FileWarning className="h-10 w-10 text-[var(--coral)]" />
        <h1 className="text-xl font-black">未找到该作品配方</h1>
        <p className="max-w-md text-xs text-[var(--dim)]">
          该链接可能不存在，或仅保存在原浏览器的本地草稿中。
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          返回发现广场
        </Link>
      </div>
    );
  }

  return <WorkDetailClient work={draft} nextSlug={fallbackNextSlug} />;
}