import type { Metadata } from "next";
import { Suspense } from "react";
import { PlazaClient } from "@/components/PlazaClient";
import { workRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "作品广场 — 无界造物 WUJIE",
  description:
    "按 Agent 工具、2026 国产与海外大模型、形态与场景平级浏览真实可玩的 AI 作品与提示词复现步骤。",
};

export default function ExplorePage() {
  const works = workRepository.listWorks();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--dim)]">
          正在加载作品广场…
        </div>
      }
    >
      <PlazaClient works={works} />
    </Suspense>
  );
}
