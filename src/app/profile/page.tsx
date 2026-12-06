import type { Metadata } from "next";
import { ProfileClient } from "@/components/ProfileClient";
import { listProviderStatuses } from "@/lib/oauth";
import { workRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "个人主页",
  description: "管理无界造物个人资料、第三方登录绑定、云端收藏的 AI 提示词配方与投稿作品草稿。",
};

export default async function ProfilePage() {
  const [allWorks, providers] = await Promise.all([
    Promise.resolve(workRepository.listWorks()),
    listProviderStatuses(),
  ]);
  return <ProfileClient allWorks={allWorks} providers={providers} />;
}
