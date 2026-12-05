import type { ToolName } from "@/types/work";

export interface ToolInfo {
  name: ToolName;
  tagline: string;
  url?: string;
  domesticFriendly?: boolean;
}

export const TOOL_LIST: readonly ToolName[] = [
  "Trae",
  "Cursor",
  "通义灵码",
  "豆包 MarsCode",
  "Claude Code",
  "Lovable",
  "Bolt.new",
  "v0",
  "Expo",
  "其他工具",
];

export const TOOL_REGISTRY: Record<ToolName, ToolInfo> = {
  Trae: { name: "Trae", tagline: "字节出品，国内直连友好的 AI 编程工具", url: "https://www.trae.cn/", domesticFriendly: true },
  Cursor: { name: "Cursor", tagline: "主流 AI 代码编辑器", url: "https://cursor.com/" },
  通义灵码: { name: "通义灵码", tagline: "阿里云 AI 编程助手，中文理解出色", url: "https://lingma.aliyun.com/", domesticFriendly: true },
  "豆包 MarsCode": { name: "豆包 MarsCode", tagline: "支持在线云端开箱即用的国产 AI 开发环境", url: "https://www.marscode.cn/", domesticFriendly: true },
  "Claude Code": { name: "Claude Code", tagline: "适合完整工程任务的 AI 终端助手", url: "https://claude.ai/code" },
  Lovable: { name: "Lovable", tagline: "聊天就能直接做出网页应用", url: "https://lovable.dev/" },
  "Bolt.new": { name: "Bolt.new", tagline: "打开浏览器就能在线生成网页", url: "https://bolt.new/" },
  v0: { name: "v0", tagline: "擅长生成高颜值界面与交互组件", url: "https://v0.dev/" },
  Expo: { name: "Expo", tagline: "快速制作 iOS 与安卓手机 App", url: "https://expo.dev/" },
  其他工具: { name: "其他工具", tagline: "其他 AI 对话或开发工具" },
};