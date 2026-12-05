import type { Metadata } from "next";
import { SubmitStudioClient } from "@/components/SubmitStudioClient";

export const metadata: Metadata = {
  title: "投稿工坊 & AI 提炼配方 — 无界造物 WUJIE",
  description:
    "粘贴原始 Cursor / Claude / Lovable 对话记录，一键提炼结构化 Prompt 配方，实时预览并提交入库。",
};

export default function SubmitPage() {
  return <SubmitStudioClient />;
}