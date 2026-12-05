import { ALL_AGENT_NAMES, SCENE_OPTIONS } from "@/data/catalog";
import type {
  SceneCategory,
  ToolName,
  WorkItem,
  WorkLinks,
  WorkSubmissionInput,
  WorkType,
} from "@/types/work";

export const VALID_TYPES: readonly WorkType[] = [
  "web",
  "miniprogram",
  "app",
  "extension",
  "desktop",
];
export const VALID_TOOLS: readonly ToolName[] = ALL_AGENT_NAMES;
export const VALID_SCENES: readonly SceneCategory[] = SCENE_OPTIONS;

export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw || !raw.trim()) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidWxCommand(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return /^#小程序:\/\/[^\s]{2,}$/.test(trimmed);
}

export function slugifyTitle(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);

  if (ascii.length >= 3) return ascii;

  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  }
  const suffix = hash.toString(36).slice(0, 6) || "draft";
  return ascii ? `${ascii}-${suffix}` : `work-${suffix}`;
}

export function normalizeAuthorHandle(author: string, rawHandle?: string): string {
  const candidate = (rawHandle || "").trim().replace(/^@+/, "");
  const cleaned = candidate.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  if (cleaned) return `@${cleaned.toLowerCase()}`;
  return `@${slugifyTitle(author || "creator").replace(/-/g, "_")}`;
}

function validateOptionalUrl(
  value: string | undefined,
  label: string,
  errors: string[],
): string | undefined {
  if (!value || !value.trim()) return undefined;
  const trimmed = value.trim();
  if (!isSafeHttpUrl(trimmed)) {
    errors.push(`${label} 需要以 http:// 或 https:// 开头`);
    return undefined;
  }
  return trimmed;
}

export function validateWorkSubmission(
  input: Partial<WorkSubmissionInput>,
): { ok: true; data: WorkItem } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  const title = (input.title || "").trim();
  if (title.length < 2 || title.length > 60) {
    errors.push("作品名称请在 2~60 个字之间");
  }

  const summary = (input.summary || "").trim();
  if (summary.length < 10 || summary.length > 240) {
    errors.push("一句话介绍请在 10~240 个字之间");
  }

  const type = input.type;
  if (!type || !VALID_TYPES.includes(type)) {
    errors.push("请选择作品形态");
  }

  const scene = input.scene;
  if (!scene || !VALID_SCENES.includes(scene)) {
    errors.push("请选择作品分类");
  }

  const tools = (input.tools || [])
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && t.length <= 40);
  if (tools.length === 0) {
    errors.push("请至少选择一个用到的 Agent");
  }

  const author = (input.author || "").trim() || "匿名作者";
  const model = (input.model || "").trim() || "DeepSeek-V4-Pro";
  const duration = (input.duration || "").trim() || "30 分钟";

  const rawLinks = input.links || {};
  const links: WorkLinks = {
    liveUrl: validateOptionalUrl(rawLinks.liveUrl, "在线体验网址", errors),
    demoUrl: validateOptionalUrl(rawLinks.demoUrl, "演示页面网址", errors),
    wxQrUrl: validateOptionalUrl(rawLinks.wxQrUrl, "官方小程序码图片链接", errors),
    iosUrl: validateOptionalUrl(rawLinks.iosUrl, "苹果端下载链接", errors),
    androidUrl: validateOptionalUrl(rawLinks.androidUrl, "安卓端下载链接", errors),
    storeUrl: validateOptionalUrl(rawLinks.storeUrl, "商店或下载链接", errors),
    sourceUrl: validateOptionalUrl(rawLinks.sourceUrl, "主页或开源链接", errors),
    isTestFlight: Boolean(rawLinks.isTestFlight),
  };

  if (rawLinks.wxCommand && rawLinks.wxCommand.trim()) {
    if (!isValidWxCommand(rawLinks.wxCommand)) {
      errors.push("微信口令需要以 #小程序:// 开头，且中间不能有空格");
    } else {
      links.wxCommand = rawLinks.wxCommand.trim();
    }
  }

  if (type === "web" && !links.liveUrl && !links.demoUrl) {
    errors.push("网页作品请填写一个能打开的体验网址");
  }
  if (type === "miniprogram" && !links.wxQrUrl && !links.wxCommand) {
    errors.push("微信小程序请提供官方小程序码图片链接或微信口令");
  }
  if (type === "app" && !links.liveUrl && !links.demoUrl && !links.iosUrl && !links.androidUrl) {
    errors.push("手机 App 请至少填写在线试玩、苹果端或安卓端链接之一");
  }
  if ((type === "extension" || type === "desktop") && !links.storeUrl && !links.demoUrl && !links.liveUrl) {
    errors.push("请填写下载地址或演示链接");
  }

  const promptSteps = (input.promptSteps || [])
    .map((s, idx) => ({
      step: idx + 1,
      stage: (s.stage || `第 ${idx + 1} 步`).trim(),
      title: (s.title || `核心步骤 ${idx + 1}`).trim(),
      prompt: (s.prompt || "").trim(),
      tip: s.tip?.trim() || undefined,
    }))
    .filter((s) => s.prompt.length >= 6);

  if (promptSteps.length === 0) {
    errors.push("请至少保留 1 条完整的核心提示词（不少于 6 个字）");
  }

  const highlights = (input.highlights || [])
    .map((h) => h.trim())
    .filter(Boolean)
    .slice(0, 6);

  const ruleFiles = (input.ruleFiles || [])
    .map((rf) => ({
      filename: (rf.filename || ".cursorrules").trim(),
      label: (rf.label || rf.filename || "规则文件").trim(),
      content: (rf.content || "").trim(),
    }))
    .filter((rf) => rf.content.length > 0);

  if (errors.length > 0 || !type || !scene) {
    return { ok: false, errors };
  }

  const badgeMap: Record<WorkType, string> = {
    web: "打开即玩",
    miniprogram: "微信体验",
    app: "手机体验",
    extension: "浏览器插件",
    desktop: "桌面端",
  };

  const work: WorkItem = {
    id: Date.now(),
    slug: slugifyTitle(title),
    title,
    summary,
    type,
    scene,
    tools,
    model,
    duration,
    turns: Math.max(1, Math.min(200, Number(input.turns) || promptSteps.length * 3)),
    author,
    authorHandle: normalizeAuthorHandle(author, input.authorHandle),
    likes: 0,
    bookmarks: 0,
    createdAt: new Date().toISOString(),
    badgeText: badgeMap[type],
    links,
    promptSteps,
    ruleFiles: ruleFiles.length > 0 ? ruleFiles : undefined,
    highlights:
      highlights.length > 0
        ? highlights
        : ["普通人照着步骤就能做出来", "支持改词生成你自己的版本"],
    health: {
      status: "unknown",
      checkedAt: new Date().toISOString(),
      note: "本地草稿，审核上架后自动巡检",
    },
    isLocalDraft: true,
  };

  return { ok: true, data: work };
}