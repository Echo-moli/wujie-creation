import { VALID_SCENES, VALID_TOOLS, VALID_TYPES } from "@/lib/validation";
import type {
  ExtractedRecipe,
  PromptStep,
  RuleFile,
  SceneCategory,
  ToolName,
  WorkType,
} from "@/types/work";

const STAGE_PRESETS = [
  { stage: "Step 1 · 冷启动架构", title: "搭建核心页面骨架与数据状态" },
  { stage: "Step 2 · 颜值/交互调优", title: "完善视觉风格与核心交互体验" },
  { stage: "Step 3 · 核心避坑纠偏", title: "修复边界问题并加固稳定性" },
  { stage: "Step 4 · 细节打磨与部署", title: "补齐收尾体验与一键发布配置" },
];

function detectTools(text: string): ToolName[] {
  const lower = text.toLowerCase();
  const found: ToolName[] = [];
  if (lower.includes("cursor") || lower.includes(".cursorrules")) found.push("Cursor");
  if (lower.includes("claude code") || lower.includes("claude.md")) found.push("Claude Code");
  if (lower.includes("lovable")) found.push("Lovable");
  if (lower.includes("bolt.new") || /\bbolt\b/.test(lower)) found.push("Bolt.new");
  if (/\bv0\b/.test(lower) || lower.includes("v0.dev")) found.push("v0");
  if (lower.includes("expo") || lower.includes("react native")) found.push("Expo");
  return found.length > 0 ? found : ["Cursor"];
}

function detectType(text: string): WorkType {
  const lower = text.toLowerCase();
  if (lower.includes("小程序") || lower.includes("miniprogram") || lower.includes("wx.")) {
    return "miniprogram";
  }
  if (
    lower.includes("manifest v3") ||
    lower.includes("chrome 插件") ||
    lower.includes("浏览器插件") ||
    lower.includes("chrome.storage")
  ) {
    return "extension";
  }
  if (
    lower.includes("testflight") ||
    lower.includes("expo") ||
    lower.includes("react native") ||
    lower.includes("ios app") ||
    lower.includes("android apk")
  ) {
    return "app";
  }
  return "web";
}

function detectScene(text: string): SceneCategory {
  const lower = text.toLowerCase();
  if (lower.includes("游戏") || lower.includes("挂机") || lower.includes("像素") || lower.includes("game")) {
    return "创意小游戏";
  }
  if (lower.includes("ui") || lower.includes("设计") || lower.includes("动效") || lower.includes("落地页")) {
    return "高颜值 UI";
  }
  if (lower.includes("llm") || lower.includes("openai") || lower.includes("gemini") || lower.includes("ai ")) {
    return "AI 套壳实用派";
  }
  return "效率工具";
}

function detectModel(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("gemini")) return "Gemini 2.5 Flash";
  if (lower.includes("gpt-4o") || lower.includes("o3") || lower.includes("openai")) return "GPT-4o";
  if (lower.includes("claude 4") || lower.includes("sonnet 4")) return "Claude Sonnet 4";
  return "Claude 3.7 Sonnet";
}

function extractRuleFiles(rawText: string): RuleFile[] {
  const files: RuleFile[] = [];
  const fenceRegex = /```(?:markdown|md|text|rules)?\s*\n([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(rawText)) !== null) {
    const body = match[1].trim();
    if (body.length < 20) continue;
    const lower = body.toLowerCase();
    if (lower.includes("cursorrules") || lower.includes("rules") || lower.includes("typescript") || lower.includes("do not")) {
      const isClaude = lower.includes("claude");
      files.push({
        filename: isClaude ? "CLAUDE.md" : ".cursorrules",
        label: isClaude ? "CLAUDE.md" : ".cursorrules",
        content: body.slice(0, 2000),
      });
      if (files.length >= 2) break;
    }
  }
  return files;
}

function autoTemplatize(prompt: string): string {
  if (/\{\{[^{}]+\}\}/.test(prompt)) return prompt;
  return prompt.replace(/[「“"]([^「」“”"\n]{2,18})[」”"]/, "「{{$1}}」");
}

function splitUserTurns(rawText: string): string[] {
  const cleaned = rawText.replace(/```[\s\S]*?```/g, "").trim();
  if (!cleaned) return [];

  const roleRegex = /^(?:User|Human|Me|Prompt|我|用户|第[一二三四五1-5]轮)\s*[:：]\s*/gim;
  if (roleRegex.test(cleaned)) {
    const chunks = cleaned.split(
      /^(?=(?:User|Human|Me|Prompt|Assistant|AI|Claude|Cursor|我|用户|助手|第[一二三四五1-5]轮)\s*[:：])/gim,
    );
    const userOnly = chunks
      .filter((c) => /^(?:User|Human|Me|Prompt|我|用户|第[一二三四五1-5]轮)\s*[:：]/i.test(c.trim()))
      .map((c) => c.replace(/^(?:User|Human|Me|Prompt|我|用户|第[一二三四五1-5]轮)\s*[:：]\s*/i, "").trim())
      .filter((c) => c.length >= 8);
    if (userOnly.length > 0) return userOnly.slice(0, 4);
  }

  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.replace(/^[\d一二三四]+[.)、]\s*/, "").trim())
    .filter((p) => p.length >= 10);

  if (paragraphs.length > 0) return paragraphs.slice(0, 4);
  return [cleaned.slice(0, 600)];
}

export function extractRecipeHeuristic(rawText: string): ExtractedRecipe {
  const trimmed = rawText.trim();
  const tools = detectTools(trimmed);
  const type = detectType(trimmed);
  const scene = detectScene(trimmed);
  const model = detectModel(trimmed);
  const turns = splitUserTurns(trimmed);
  const ruleFiles = extractRuleFiles(trimmed);

  const quotedTitle = trimmed.match(/[「“"]([^「」“”"\n]{2,24})[」”"]/)?.[1];
  const firstLine = (turns[0] || trimmed).split("\n")[0].trim();
  const title = quotedTitle || firstLine.slice(0, 24).replace(/[。，,.!！?？]+$/, "") || "未命名 Vibe 作品";

  const summary =
    firstLine.length >= 12
      ? firstLine.slice(0, 96) + (firstLine.length > 96 ? "…" : "")
      : `使用 ${tools.join(" + ")} 快速构建的${scene}作品，包含完整可复刻分步 Prompt。`;

  const promptSteps: PromptStep[] = (turns.length > 0 ? turns : [trimmed]).map((chunk, idx) => {
    const preset = STAGE_PRESETS[Math.min(idx, STAGE_PRESETS.length - 1)];
    return {
      step: idx + 1,
      stage: preset.stage,
      title: preset.title,
      prompt: autoTemplatize(chunk.slice(0, 800)),
      tip:
        idx === 0
          ? "首轮先锁定核心状态与单屏布局，避免一次塞入过多外围功能。"
          : idx === turns.length - 1 && turns.length >= 2
            ? "复刻时优先检查边界输入、移动端适配与本地持久化。"
            : undefined,
    };
  });

  const highlights = [
    `核心工具栈：${tools.join(" + ")}`,
    `提炼自 ${Math.max(turns.length, 1)} 轮关键对话，支持 {{变量}} 一键替换`,
    ruleFiles.length > 0 ? `附带 ${ruleFiles.map((r) => r.label).join(" / ")} 规则文件` : "零后端依赖，适合快速二次复刻",
  ];

  return {
    title,
    summary,
    type,
    scene,
    tools,
    model,
    duration: `${Math.max(15, promptSteps.length * 15)} 分钟`,
    turns: Math.max(promptSteps.length * 3, 4),
    highlights,
    promptSteps,
    ruleFiles,
  };
}

function parseJsonLoosely(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

function coerceExtractedRecipe(raw: unknown, fallback: ExtractedRecipe): ExtractedRecipe {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;

  const type = VALID_TYPES.includes(obj.type as WorkType) ? (obj.type as WorkType) : fallback.type;
  const scene = VALID_SCENES.includes(obj.scene as SceneCategory)
    ? (obj.scene as SceneCategory)
    : fallback.scene;
  const toolsRaw = Array.isArray(obj.tools)
    ? obj.tools.filter((t): t is ToolName => VALID_TOOLS.includes(t as ToolName))
    : [];

  const stepsRaw = Array.isArray(obj.promptSteps) ? obj.promptSteps : [];
  const promptSteps: PromptStep[] = [];
  for (const item of stepsRaw) {
    if (!item || typeof item !== "object") continue;
    const s = item as Record<string, unknown>;
    const prompt = typeof s.prompt === "string" ? s.prompt.trim() : "";
    if (!prompt) continue;
    const idx = promptSteps.length;
    const tip = typeof s.tip === "string" && s.tip.trim() ? s.tip.trim() : undefined;
    promptSteps.push({
      step: idx + 1,
      stage: typeof s.stage === "string" && s.stage.trim() ? s.stage.trim() : `Step ${idx + 1}`,
      title: typeof s.title === "string" && s.title.trim() ? s.title.trim() : `步骤 ${idx + 1}`,
      prompt,
      ...(tip ? { tip } : {}),
    });
  }

  const parsedHighlights = Array.isArray(obj.highlights)
    ? obj.highlights
        .filter((h): h is string => typeof h === "string" && h.trim().length > 0)
        .map((h) => h.trim())
        .slice(0, 5)
    : [];

  return {
    title: typeof obj.title === "string" && obj.title.trim() ? obj.title.trim().slice(0, 60) : fallback.title,
    summary:
      typeof obj.summary === "string" && obj.summary.trim()
        ? obj.summary.trim().slice(0, 220)
        : fallback.summary,
    type,
    scene,
    tools: toolsRaw.length > 0 ? Array.from(new Set(toolsRaw)) : fallback.tools,
    model: typeof obj.model === "string" && obj.model.trim() ? obj.model.trim() : fallback.model,
    duration:
      typeof obj.duration === "string" && obj.duration.trim() ? obj.duration.trim() : fallback.duration,
    turns: typeof obj.turns === "number" && obj.turns > 0 ? Math.round(obj.turns) : fallback.turns,
    highlights: parsedHighlights.length > 0 ? parsedHighlights : fallback.highlights,
    promptSteps: promptSteps.length > 0 ? promptSteps : fallback.promptSteps,
    ruleFiles: fallback.ruleFiles,
  };
}

export async function extractRecipeWithAI(rawText: string): Promise<{
  recipe: ExtractedRecipe;
  mode: "gemini" | "openai" | "heuristic";
  warning?: string;
}> {
  const heuristic = extractRecipeHeuristic(rawText);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const warnings: string[] = [];

  const systemInstruction =
    "你是无界造物 WUJIE 的 Prompt 配方提炼专家。请将用户粘贴的原始 AI 编程聊天记录提炼为严格 JSON，字段包含 title, summary, type(web|miniprogram|app|extension), scene(效率工具|创意小游戏|高颜值 UI|AI 套壳实用派), tools(Cursor|Lovable|Bolt.new|Claude Code|v0|Expo 数组), model, duration, turns, highlights(字符串数组), promptSteps([{step, stage, title, prompt, tip}])。请在 prompt 中将关键主题词改写为 {{变量}} 占位符。";

  if (geminiKey) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemInstruction}\n\n原始记录：\n${rawText.slice(0, 16000)}` }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
          }),
          signal: AbortSignal.timeout(15000),
        },
      );
      if (resp.ok) {
        const json = (await resp.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            recipe: coerceExtractedRecipe(parseJsonLoosely(text), heuristic),
            mode: "gemini",
          };
        }
        warnings.push("Gemini API 返回内容为空。");
      } else {
        warnings.push(`Gemini API 返回 HTTP ${resp.status}。`);
      }
    } catch {
      warnings.push("Gemini API 调用超时或解析失败。");
    }
  }

  if (openaiKey) {
    try {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          temperature: 0.2,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: rawText.slice(0, 16000) },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (resp.ok) {
        const json = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = json.choices?.[0]?.message?.content;
        if (text) {
          return {
            recipe: coerceExtractedRecipe(parseJsonLoosely(text), heuristic),
            mode: "openai",
            ...(warnings.length > 0 ? { warning: `${warnings.join(" ")} 已自动切换至 OpenAI。` } : {}),
          };
        }
        warnings.push("OpenAI API 返回内容为空。");
      } else {
        warnings.push(`OpenAI API 返回 HTTP ${resp.status}。`);
      }
    } catch {
      warnings.push("OpenAI API 调用超时或解析失败。");
    }
  }

  return {
    recipe: heuristic,
    mode: "heuristic",
    ...(warnings.length > 0
      ? { warning: `${warnings.join(" ")} 已自动降级为本地启发式提炼引擎。` }
      : {}),
  };
}