import type { Metadata } from "next";
import { ProfileClient } from "@/components/ProfileClient";
import { workRepository } from "@/lib/repository";

export const metadata: Metadata = {
  title: "个人主页",
  description: "管理无界造物个人资料、云端收藏的 AI 提示词配方与投稿作品草稿。",
};

export default function ProfilePage() {
  const allWorks = workRepository.listWorks();
  return <ProfileClient allWorks={allWorks} />;
}
