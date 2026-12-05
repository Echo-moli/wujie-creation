import { describe, expect, it } from "vitest";
import { extractRecipeHeuristic, extractRecipeWithAI } from "@/lib/recipe-extractor";

describe("recipe-extractor", () => {
  it("extracts multi-turn chat log into structured steps, tools, and rule files", () => {
    const raw = `
User: 用 Cursor 和 Tailwind 做一个「极简播客剪辑器」Web 工具，支持波形预览。
Assistant: 好的，我已经初始化了项目结构。
User: 增加快捷键空格播放，并把主题色调整为高颜值暗黑荧光绿。
Assistant: 已更新样式。
User: 修复 Safari AudioContext 自动播放被拦截的问题。

\`\`\`rules
# .cursorrules
- Always unlock AudioContext on user gesture.
\`\`\`
    `;
    const recipe = extractRecipeHeuristic(raw);
    expect(recipe.title).toBe("极简播客剪辑器");
    expect(recipe.type).toBe("web");
    expect(recipe.tools).toContain("Cursor");
    expect(recipe.promptSteps.length).toBe(3);
    expect(recipe.promptSteps[0].prompt).toContain("{{极简播客剪辑器}}");
    expect(recipe.ruleFiles.length).toBe(1);
    expect(recipe.ruleFiles[0].filename).toBe(".cursorrules");
  });

  it("detects miniprogram and extension types accurately", () => {
    const mini = extractRecipeHeuristic("帮我做一个微信小程序，调用 wx.setKeepScreenOn 常亮屏幕");
    expect(mini.type).toBe("miniprogram");

    const ext = extractRecipeHeuristic("用 Claude Code 写一个 Manifest V3 Chrome 插件管理标签页");
    expect(ext.type).toBe("extension");
    expect(ext.tools).toContain("Claude Code");
  });

  it("falls back cleanly to heuristic mode when no API keys are configured", async () => {
    const origGemini = process.env.GEMINI_API_KEY;
    const origOpenAI = process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const res = await extractRecipeWithAI("用 Lovable 做一个高颜值 UI 个人作品集网站");
      expect(res.mode).toBe("heuristic");
      expect(res.recipe.tools).toContain("Lovable");
      expect(res.recipe.promptSteps.length).toBeGreaterThanOrEqual(1);
    } finally {
      if (origGemini) process.env.GEMINI_API_KEY = origGemini;
      if (origOpenAI) process.env.OPENAI_API_KEY = origOpenAI;
    }
  });
});