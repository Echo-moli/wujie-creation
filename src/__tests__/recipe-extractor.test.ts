import { afterEach, describe, expect, it, vi } from "vitest";
import { extractRecipeHeuristic, extractRecipeWithAI } from "@/lib/recipe-extractor";

describe("recipe-extractor", () => {
  const origGemini = process.env.GEMINI_API_KEY;
  const origOpenAI = process.env.OPENAI_API_KEY;
  const origFetch = globalThis.fetch;

  afterEach(() => {
    if (origGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = origGemini;
    if (origOpenAI === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = origOpenAI;
    globalThis.fetch = origFetch;
    vi.restoreAllMocks();
  });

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
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const res = await extractRecipeWithAI("用 Lovable 做一个高颜值 UI 个人作品集网站");
    expect(res.mode).toBe("heuristic");
    expect(res.warning).toBeUndefined();
    expect(res.recipe.tools).toContain("Lovable");
    expect(res.recipe.promptSteps.length).toBeGreaterThanOrEqual(1);
  });

  it("parses fenced JSON from Gemini and preserves fallback highlights when empty", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    delete process.env.OPENAI_API_KEY;

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '```json\n{"title":"AI 播客工作台","summary":"支持波形预览的极简播客工具","type":"web","scene":"效率工具","tools":["Cursor"],"highlights":[],"promptSteps":[{"step":1,"stage":"Step 1","title":"初始化","prompt":"构建 {{播客工作台}}"}]}\n```',
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const res = await extractRecipeWithAI("用 Cursor 做一个播客剪辑工具");
    expect(res.mode).toBe("gemini");
    expect(res.recipe.title).toBe("AI 播客工作台");
    expect(res.recipe.highlights.length).toBeGreaterThan(0);
  });

  it("falls through from Gemini HTTP 429 to OpenAI and surfaces a warning", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.OPENAI_API_KEY = "test-openai-key";

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    title: "OpenAI 兜底配方",
                    summary: "由 OpenAI 接管提炼的实战配方",
                    type: "web",
                    scene: "效率工具",
                    tools: ["Cursor"],
                    promptSteps: [{ step: 1, stage: "Step 1", title: "冷启动", prompt: "搭建 {{工具}}" }],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    globalThis.fetch = mockFetch;

    const res = await extractRecipeWithAI("用 Cursor 做一个极简网页小工具");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(res.mode).toBe("openai");
    expect(res.recipe.title).toBe("OpenAI 兜底配方");
    expect(res.warning).toContain("429");
  });

  it("falls through from Gemini network error to heuristic with warning when OpenAI also fails", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.OPENAI_API_KEY = "test-openai-key";

    const mockFetch = vi
      .fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(new Response("error", { status: 503 }));
    globalThis.fetch = mockFetch;

    const res = await extractRecipeWithAI("用 Bolt.new 做一个像素小游戏");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(res.mode).toBe("heuristic");
    expect(res.warning).toContain("Gemini");
    expect(res.warning).toContain("503");
  });
});