import type { Metadata } from "next";
import { CollectionsClient } from "@/components/CollectionsClient";
import { workRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "我的收藏与本地草稿 — 无界造物 WUJIE",
  description: "管理收藏的 Vibe Coding Prompt 配方与本地投稿草稿。",
};

export default function CollectionsPage() {
  const works = workRepository.listWorks();
  return <CollectionsClient works={works} />;
}