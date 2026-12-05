import type { ToolName } from "@/types/work";

export interface ToolAffiliateInfo {
  name: ToolName;
  tagline: string;
  url: string;
}

export const TOOL_AFFILIATES: Record<ToolName, ToolAffiliateInfo> = {
  Cursor: { name: "Cursor", tagline: "AI 原生代码编辑器", url: "https://cursor.com/?ref=wujie-creation" },
  Lovable: { name: "Lovable", tagline: "对话即生成全栈 Web 应用", url: "https://lovable.dev/?via=wujie-creation" },
  "Bolt.new": { name: "Bolt.new", tagline: "浏览器内秒级全栈开发", url: "https://bolt.new/?ref=wujie-creation" },
  "Claude Code": { name: "Claude Code", tagline: "终端 Agent 级工程编程", url: "https://claude.ai/code?ref=wujie-creation" },
  v0: { name: "v0", tagline: "高颜值 React / Tailwind UI 生成", url: "https://v0.dev/?ref=wujie-creation" },
  Expo: { name: "Expo", tagline: "跨端 iOS / Android 快速构建", url: "https://expo.dev/?ref=wujie-creation" },
};