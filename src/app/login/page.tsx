import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthClient } from "@/components/AuthClient";
import { listProviderStatuses } from "@/lib/oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "登录与注册",
  description:
    "登录或注册无界造物 WUJIE 账号，支持 Google、GitHub、Gitee 码云、微信、QQ 与邮箱登录，云端同步提示词配方收藏。",
};

export default async function LoginPage() {
  const providers = await listProviderStatuses();
  return (
    <Suspense fallback={null}>
      <AuthClient providers={providers} />
    </Suspense>
  );
}
