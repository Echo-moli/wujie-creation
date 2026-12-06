import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthClient } from "@/components/AuthClient";

export const metadata: Metadata = {
  title: "登录与注册",
  description: "登录或注册无界造物 WUJIE 账号，云端同步收藏的 AI 提示词配方并创建专属创作者主页。",
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthClient />
    </Suspense>
  );
}
