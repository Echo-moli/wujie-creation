import type {
  SceneCategory,
  ToolName,
  WorkItem,
  WorkLinks,
  WorkSubmissionInput,
  WorkType,
} from "@/types/work";

export const VALID_TYPES: readonly WorkType[] = ["web", "miniprogram", "app", "extension"];
export const VALID_TOOLS: readonly ToolName[] = [
  "Cursor",
  "Lovable",
  "Bolt.new",
  "Claude Code",
  "v0",
  "Expo",
];
export const VALID_SCENES: readonly SceneCategory[] = [
  "效率工具",
  "创意小游戏",
  "高颜值 UI",
  "AI 套壳实用派",
];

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
  return ascii ? `${ascii}-${suffix}` : `vibe-${suffix}`;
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
    errors.push(`${label} 必须是合法的 http:// 或 https:// 链接`);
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
    errors.push("作品标题需在 2~60 个字符之间");
  }

  const summary = (input.summary || "").trim();
  if (summary.length < 10 || summary.length > 240) {
    errors.push("作品简介需在 10~240 个字符之间");
  }

  const type = input.type;
  if (!type || !VALID_TYPES.includes(type)) {
    errors.push("请选择有效的作品形态");
  }

  const scene = input.scene;
  if (!scene || !VALID_SCENES.includes(scene)) {
    errors.push("请选择有效的应用场景");
  }

  const tools = (input.tools || []).filter((t): t is ToolName =>
    VALID_TOOLS.includes(t),
  );
  if (tools.length === 0) {
    errors.push("请至少选择一个 AI 编程工具");
  }

  const author = (input.author || "").trim() || "匿名造物者";
  const model = (input.model || "").trim() || "Claude 3.7 Sonnet";
  const duration = (input.duration || "").trim() || "30 分钟";

  const rawLinks = input.links || {};
  const links: WorkLinks = {
    liveUrl: validateOptionalUrl(rawLinks.liveUrl, "在线体验链接", errors),
    demoUrl: validateOptionalUrl(rawLinks.demoUrl, "Demo 演示链接", errors),
    wxQrUrl: validateOptionalUrl(rawLinks.wxQrUrl, "小程序二维码链接", errors),
    iosUrl: validateOptionalUrl(rawLinks.iosUrl, "iOS / TestFlight 链接", errors),
    androidUrl: validateOptionalUrl(rawLinks.androidUrl, "Android 下载链接", errors),
    storeUrl: validateOptionalUrl(rawLinks.storeUrl, "插件商店链接", errors),
    sourceUrl: validateOptionalUrl(rawLinks.sourceUrl, "源码仓库链接", errors),
    isTestFlight: Boolean(rawLinks.isTestFlight),
  };

  if (rawLinks.wxCommand && rawLinks.wxCommand.trim()) {
    if (!isValidWxCommand(rawLinks.wxCommand)) {
      errors.push("微信小程序口令需以 #小程序:// 开头且不含空格");
    } else {
      links.wxCommand = rawLinks.wxCommand.trim();
    }
  }

  if (type === "web" && !links.liveUrl && !links.demoUrl) {
    errors.push("Web 网页作品需提供在线体验链接或 Demo 链接");
  }
  if (type === "miniprogram" && !links.wxCommand && !links.wxQrUrl) {
    errors.push("微信小程序作品需提供微信口令或二维码链接");
  }
  if (type === "app" && !links.liveUrl && !links.demoUrl && !links.iosUrl && !links.androidUrl) {
    errors.push("移动 App 作品需至少提供在线预览、iOS 或 Android 链接之一");
  }
  if (type === "extension" && !links.storeUrl && !links.liveUrl && !links.sourceUrl) {
    errors.push("浏览器插件需提供商店、体验或源码链接之一");
  }

  const promptSteps = (input.promptSteps || [])
    .map((s, idx) => ({
      step: idx + 1,
      stage: (s.stage || "").trim() || `Step ${idx + 1} · 实战提示词`,
      title: (s.title || "").trim() || `步骤 ${idx + 1}`,
      prompt: (s.prompt || "").trim(),
      tip: s.tip?.trim() || undefined,
    }))
    .filter((s) => s.prompt.length >= 6);

  if (promptSteps.length === 0) {
    errors.push("请至少提供 1 条有效的分步 Prompt（不少于 6 个字符）");
  }

  const ruleFiles = (input.ruleFiles || [])
    .map((rf) => ({
      filename: (rf.filename || "").trim() || ".cursorrules",
      label: (rf.label || "").trim() || (rf.filename || ".cursorrules").trim(),
      content: (rf.content || "").trim(),
    }))
    .filter((rf) => rf.content.length > 0);

  const highlights = (input.highlights || [])
    .map((h) => h.trim())
    .filter(Boolean)
    .slice(0, 6);

  if (errors.length > 0 || !type || !scene) {
    return { ok: false, errors };
  }

  const badgeMap: Record<WorkType, string> = {
    web: "可在线玩",
    miniprogram: "微信直达",
    app: links.isTestFlight ? "TestFlight" : "分端体验",
    extension: "浏览器插件",
  };

  const now = new Date().toISOString();
  const slug = slugifyTitle(title);

  const work: WorkItem = {
    id: Date.now(),
    slug,
    title,
    summary,
    type,
    scene,
    tools: Array.from(new Set(tools)),
    model,
    duration,
    turns: Math.max(1, Number(input.turns) || promptSteps.length * 3),
    author,
    authorHandle: normalizeAuthorHandle(author, input.authorHandle),
    likes: 1,
    bookmarks: 0,
    createdAt: now,
    badgeText: badgeMap[type],
    links,
    promptSteps,
    ruleFiles: ruleFiles.length > 0 ? ruleFiles : undefined,
    highlights: highlights.length > 0 ? highlights : ["由创作者通过无界造物工坊提炼"],
    isLocalDraft: true,
  };

  return { ok: true, data: work };
}