import type { SceneCategory, WorkType } from "@/types/work";

export interface AgentOption {
  name: string;
  tagline: string;
  url?: string;
}

export interface AgentGroup {
  group: string;
  items: AgentOption[];
}

export interface ModelOption {
  name: string;
  hint: string;
  vision?: boolean;
  thinking?: boolean;
}

export interface ModelGroup {
  vendor: string;
  region: "domestic" | "global";
  items: ModelOption[];
}

export const AGENT_GROUPS: AgentGroup[] = [
  {
    group: "国产 AI 编程 / Agent",
    items: [
      { name: "Trae", tagline: "字节出品，国内直连友好", url: "https://www.trae.cn/" },
      { name: "通义灵码", tagline: "阿里云 AI 编程助手", url: "https://lingma.aliyun.com/" },
      { name: "豆包 MarsCode", tagline: "云端开箱即用国产 IDE", url: "https://www.marscode.cn/" },
      { name: "文心快码 Comate", tagline: "百度智能编程助手", url: "https://comate.baidu.com/" },
      { name: "腾讯 CodeBuddy", tagline: "腾讯云 AI 代码助手" },
      { name: "OpenClaw", tagline: "热门开源自主智能体" },
      { name: "秒哒", tagline: "无代码对话生成应用" },
      { name: "扣子 Coze", tagline: "字节智能体搭建平台", url: "https://www.coze.cn/" },
      { name: "Dify", tagline: "开源 AI 应用编排平台", url: "https://dify.ai/" },
    ],
  },
  {
    group: "AI 编辑器 / IDE",
    items: [
      { name: "Cursor / Grok Build", tagline: "主流 AI 代码编辑器", url: "https://cursor.com/" },
      { name: "Antigravity", tagline: "Google 新一代 Agent IDE" },
      { name: "Windsurf", tagline: "AI 协作代码编辑器", url: "https://windsurf.com/" },
      { name: "GitHub Copilot", tagline: "GitHub 官方编程助手", url: "https://github.com/features/copilot" },
      { name: "Kiro", tagline: "规格驱动型 AI IDE", url: "https://kiro.dev/" },
      { name: "Cline / Roo Code", tagline: "开源 VS Code Agent 插件" },
      { name: "Zed AI", tagline: "极速原生编辑器 AI 助手", url: "https://zed.dev/" },
    ],
  },
  {
    group: "终端 / 自主工程 Agent",
    items: [
      { name: "Claude Code", tagline: "Anthropic 终端工程 Agent", url: "https://claude.ai/code" },
      { name: "OpenAI Codex", tagline: "OpenAI 终端/云端编程 Agent" },
      { name: "Gemini CLI", tagline: "Google 开源终端 Agent" },
      { name: "OpenCode", tagline: "开源多模型终端 Agent" },
      { name: "Aider", tagline: "经典 Git 协同终端编程工具" },
      { name: "Devin", tagline: "全自主 AI 软件工程师" },
    ],
  },
  {
    group: "对话一键建站 / App",
    items: [
      { name: "Lovable", tagline: "对话直接生成全栈网页", url: "https://lovable.dev/" },
      { name: "Bolt.new", tagline: "浏览器内秒级全栈开发", url: "https://bolt.new/" },
      { name: "v0", tagline: "高颜值界面与组件生成", url: "https://v0.dev/" },
      { name: "Replit Agent", tagline: "云端对话建站并部署", url: "https://replit.com/" },
      { name: "Expo", tagline: "跨端 iOS / 安卓 App 构建", url: "https://expo.dev/" },
      { name: "YouWare", tagline: "AI 作品一键发布社区" },
      { name: "网页对话直出", tagline: "直接用网页聊天框生成单文件" },
      { name: "其他 Agent", tagline: "其他 AI 工具或自定义工作流" },
    ],
  },
];

export const MODEL_GROUPS: ModelGroup[] = [
  {
    vendor: "深度求索（DeepSeek）",
    region: "domestic",
    items: [
      { name: "DeepSeek-V4-Pro", hint: "旗舰，1M 上下文", thinking: true },
      { name: "DeepSeek-V4-Flash", hint: "旗舰，1M 上下文，速度优先", thinking: true },
    ],
  },
  {
    vendor: "月之暗面（Kimi）",
    region: "domestic",
    items: [
      { name: "Kimi-K3", hint: "长程自主任务，前端能力突出", vision: true, thinking: true },
      { name: "Kimi-K2.7-Code", hint: "多模态，面向编程优化", vision: true, thinking: true },
      { name: "Kimi-K2.6", hint: "多模态，适合日常任务", vision: true, thinking: true },
    ],
  },
  {
    vendor: "MiniMax",
    region: "domestic",
    items: [
      { name: "MiniMax M4", hint: "原生多模态，软件工程/电脑操作/3D", vision: true, thinking: true },
      { name: "MiniMax-M3", hint: "原生多模态，擅长代码与智能体", vision: true, thinking: true },
      { name: "MiniMax-m2.7", hint: "均衡，性价比高", vision: true, thinking: true },
    ],
  },
  {
    vendor: "智谱（GLM）",
    region: "domestic",
    items: [
      { name: "GLM-5.3", hint: "新一代模型，支持 1M 上下文", vision: true, thinking: true },
      { name: "GLM-5.3-Flash", hint: "新一代模型的快速版本", thinking: true },
      { name: "GLM-5.2", hint: "1M 上下文，擅长长程任务", vision: true, thinking: true },
      { name: "GLM-5.1", hint: "能力均衡，适合日常使用", thinking: true },
      { name: "GLM-5v-Turbo", hint: "原生多模态模型", vision: true, thinking: true },
    ],
  },
  {
    vendor: "腾讯混元",
    region: "domestic",
    items: [
      { name: "Hy4 preview", hint: "混元新一代模型", vision: true, thinking: true },
      { name: "Hy4 flash", hint: "混元 Hy4 接入版，带视觉理解", vision: true },
      { name: "Hy3", hint: "混元思考模型，增强推理", vision: true, thinking: true },
    ],
  },
  {
    vendor: "阶跃星辰（StepFun）",
    region: "domestic",
    items: [
      { name: "Step 5", hint: "1M 上下文，软件工程/网页设计/3D", vision: true, thinking: true },
    ],
  },
  {
    vendor: "通义千问 / 豆包",
    region: "domestic",
    items: [
      { name: "Qwen3.8", hint: "通义千问新一代旗舰", vision: true, thinking: true },
      { name: "Qwen3-Coder", hint: "阿里专项编程模型", thinking: true },
      { name: "Doubao-Seed-Code", hint: "字节豆包编程模型", thinking: true },
    ],
  },
  {
    vendor: "Anthropic（Claude）",
    region: "global",
    items: [
      { name: "Claude Fable 5.2", hint: "2026-11 新旗舰，高速大型重构与架构", vision: true, thinking: true },
      { name: "Claude Mythos 5.2", hint: "深度推理与复杂软件工程", vision: true, thinking: true },
      { name: "Claude Opus 5.5", hint: "长程自主编程 Agent 旗舰", vision: true, thinking: true },
      { name: "Claude Sonnet 5.5", hint: "主力均衡高性价比编程模型", vision: true, thinking: true },
      { name: "Claude Haiku 5.5", hint: "极速轻量日常模型", vision: true },
    ],
  },
  {
    vendor: "OpenAI（GPT）",
    region: "global",
    items: [
      { name: "GPT-6.2 Astra", hint: "最新旗舰，深度推理与多智能体", vision: true, thinking: true },
      { name: "GPT-6.2 Sol", hint: "编程 Agent 榜单主力，低延迟高精度", vision: true, thinking: true },
      { name: "GPT-6.2 Luna", hint: "极速高性价比轻量档", vision: true },
      { name: "GPT-6.2 Cyber", hint: "代码安全审计专项模型", thinking: true },
      { name: "GPT-5.6 Sol / Terra", hint: "稳健企业级工程模型", vision: true, thinking: true },
    ],
  },
  {
    vendor: "Google（Gemini）",
    region: "global",
    items: [
      { name: "Gemini 4 Neon", hint: "2026-11 新旗舰，1M 上下文与深度推理", vision: true, thinking: true },
      { name: "Gemini 4 Carbon", hint: "重度多模态与复杂代码工程", vision: true, thinking: true },
      { name: "Gemini 4 Argon", hint: "主力均衡版本", vision: true, thinking: true },
      { name: "Gemini 4 Hydrogen", hint: "极速高性价比迭代", vision: true },
      { name: "Gemini 3.8 Flash", hint: "百万上下文极速多模态", vision: true },
    ],
  },
  {
    vendor: "xAI（Grok）",
    region: "global",
    items: [
      { name: "Grok 4.7", hint: "最新旗舰，实时信息与代码迭代", vision: true, thinking: true },
      { name: "Grok 4", hint: "通用工程与检索模型", vision: true, thinking: true },
    ],
  },
  {
    vendor: "开源与其他海外模型",
    region: "global",
    items: [
      { name: "Llama 4", hint: "Meta 开源主力大模型", vision: true },
      { name: "Mistral / Codestral", hint: "欧洲开源代码模型" },
      { name: "其他 / 自定义模型", hint: "投稿时可手动输入任意新型号" },
    ],
  },
];

export const ALL_AGENTS: AgentOption[] = AGENT_GROUPS.flatMap((g) => g.items);
export const ALL_AGENT_NAMES: string[] = ALL_AGENTS.map((a) => a.name);
export const AGENT_MAP: Record<string, AgentOption> = Object.fromEntries(
  ALL_AGENTS.map((a) => [a.name, a]),
);

export const ALL_MODELS: ModelOption[] = MODEL_GROUPS.flatMap((g) => g.items);
export const ALL_MODEL_NAMES: string[] = ALL_MODELS.map((m) => m.name);

export const WORK_TYPE_OPTIONS: { key: WorkType; label: string }[] = [
  { key: "web", label: "网页作品" },
  { key: "miniprogram", label: "微信小程序" },
  { key: "app", label: "手机 App" },
  { key: "extension", label: "浏览器小工具" },
  { key: "desktop", label: "桌面软件" },
];

export const SCENE_OPTIONS: SceneCategory[] = [
  "效率工具",
  "创意小游戏",
  "高颜值 UI",
  "生活实用",
  "AI 实用派",
  "学习成长",
];