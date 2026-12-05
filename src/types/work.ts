export type WorkType = "web" | "miniprogram" | "app" | "extension";
export type ToolName = "Cursor" | "Lovable" | "Bolt.new" | "Claude Code" | "v0" | "Expo";
export type SceneCategory = "效率工具" | "创意小游戏" | "高颜值 UI" | "AI 套壳实用派";

export interface PromptStep {
  step: number;
  stage: string;
  title: string;
  prompt: string;
  tip?: string;
}

export interface RuleFile {
  filename: string;
  label: string;
  content: string;
}

export interface WorkLinks {
  liveUrl?: string;
  demoUrl?: string;
  wxCommand?: string;
  wxQrUrl?: string;
  iosUrl?: string;
  isTestFlight?: boolean;
  androidUrl?: string;
  storeUrl?: string;
  sourceUrl?: string;
}

export interface WorkItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  type: WorkType;
  scene: SceneCategory;
  tools: ToolName[];
  model: string;
  duration: string;
  turns: number;
  author: string;
  authorHandle?: string;
  likes: number;
  bookmarks: number;
  createdAt: string;
  coverUrl?: string;
  badgeText: string;
  links: WorkLinks;
  promptSteps: PromptStep[];
  ruleFiles?: RuleFile[];
  highlights: string[];
}