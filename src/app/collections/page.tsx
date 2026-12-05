import type { Metadata } from "next";
import { CollectionsClient } from "@/components/CollectionsClient";
import { workRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "我的收藏与草稿 — 无界造物 WUJIE",
  description: "管理已收藏的 AI 应用复现配方与当前设备保存的本地提交草稿。",
};

export default function CollectionsPage() {
  const works = workRepository.listWorks();
  return <CollectionsClient works={works} />;
}
