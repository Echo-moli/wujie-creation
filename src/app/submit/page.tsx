import type { Metadata } from "next";
import { SubmitStudioClient } from "@/components/SubmitStudioClient";

export const metadata: Metadata = {
  title: "提交作品 — 无界造物 WUJIE",
  description:
    "导入 AI 开发对话记录，自动脱敏并整理结构化提示词复现步骤，预览后提交收录。",
};

export default function SubmitPage() {
  return <SubmitStudioClient />;
}
