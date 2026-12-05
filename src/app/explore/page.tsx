import type { Metadata } from "next";
import { Suspense } from "react";
import { PlazaClient } from "@/components/PlazaClient";
import { workRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "作品广场 — 无界造物 WUJIE",
  description:
    "按 Agent 工具、大模型版本、应用形态与使用场景检索可在线体验的 AI 作品与完整复现步骤。",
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
