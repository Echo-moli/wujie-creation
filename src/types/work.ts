export type WorkType = "web" | "miniprogram" | "app" | "extension";

export type ToolName =
  | "Trae"
  | "Cursor"
  | "通义灵码"
  | "豆包 MarsCode"
  | "Claude Code"
  | "Lovable"
  | "Bolt.new"
  | "v0"
  | "Expo"
  | "其他工具";

export type SceneCategory =
  | "效率工具"
  | "创意小游戏"
  | "高颜值 UI"
  | "AI 套壳实用派";

export type HealthStatus = "healthy" | "degraded" | "expired" | "unknown";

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

export interface WorkHealth {
  status: HealthStatus;
  httpStatus?: number;
  embeddable?: boolean;
  checkedAt: string;
  note?: string;
  testFlightWarning?: boolean;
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
  health?: WorkHealth;
  isLocalDraft?: boolean;
}

export interface ExtractedRecipe {
  title: string;
  summary: string;
  type: WorkType;
  scene: SceneCategory;
  tools: ToolName[];
  model: string;
  duration: string;
  turns: number;
  highlights: string[];
  promptSteps: PromptStep[];
  ruleFiles: RuleFile[];
}

export interface WorkSubmissionInput {
  title: string;
  summary: string;
  type: WorkType;
  scene: SceneCategory;
  tools: ToolName[];
  model: string;
  duration: string;
  turns?: number;
  author: string;
  authorHandle?: string;
  links: WorkLinks;
  highlights: string[];
  promptSteps: PromptStep[];
  ruleFiles?: RuleFile[];
}

export interface CreatorProfile {
  handle: string;
  displayName: string;
  works: WorkItem[];
  totalLikes: number;
  totalBookmarks: number;
  topTools: ToolName[];
}