import { afterEach, describe, expect, it, vi } from "vitest";
import { extractRecipeHeuristic, extractRecipeWithAI } from "@/lib/recipe-extractor";

describe("extractRecipeHeuristic", () => {
  it("detects domestic tools like Trae and 通义灵码", () => {
    const raw = `我：用 Trae 搭配通义灵码做一个「极简记账本」网页，记录每天买咖啡和吃饭的花费。
AI：好的。
我：把图表改成深色风格，并增加每周支出汇总统计与导出功能。`;
    const recipe = extractRecipeHeuristic(raw);
    expect(recipe.tools).toContain("Trae");
    expect(recipe.tools).toContain("通义灵码");
    expect(recipe.promptSteps.length).toBeGreaterThanOrEqual(2);
    expect(recipe.promptSteps[0].prompt).toContain("{{极简记账本}}");
  });

  it("extracts WeChat mini-program type", () => {
    const raw = "帮我做一个微信小程序，点选食材生成菜谱，调用 wx.setKeepScreenOn。";
    const recipe = extractRecipeHeuristic(raw);
    expect(recipe.type).toBe("miniprogram");
  });
});

describe("extractRecipeWithAI", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("falls back to heuristic mode and redacts sensitive info when no API key is set", async () => {
    delete process.env.LLM_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const result = await extractRecipeWithAI(
      "我：帮我用 Trae 做一个备忘录，我的手机号是 13900139000，密钥 sk-abcdef1234567890abcdef",
    );
    expect(result.mode).toBe("heuristic");
    expect(result.redactedCount).toBe(2);
    expect(result.recipe.promptSteps[0].prompt).not.toContain("13900139000");
    expect(result.recipe.promptSteps[0].prompt).not.toContain("sk-abcdef");
  });

  it("calls domestic OpenAI-compatible endpoint with sanitized text", async () => {
    process.env.LLM_API_KEY = "test-key";
    process.env.LLM_BASE_URL = "https://api.deepseek.com/v1";
    process.env.LLM_MODEL = "deepseek-chat";

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  title: "极简倒数日",
                  summary: "用 Trae 和 DeepSeek 20 分钟做出的极简倒数日网页工具。",
                  type: "web",
                  scene: "效率工具",
                  tools: ["Trae"],
                  model: "DeepSeek",
                  duration: "20 分钟",
                  turns: 6,
                  highlights: ["开箱即用"],
                  promptSteps: [
                    { stage: "第 1 步", title: "搭初版", prompt: "做一个「{{极简倒数日}}」网页工具。" },
                  ],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const res = await extractRecipeWithAI("我：用 Trae 做倒数日，联系邮箱 test@163.com");
    expect(res.mode).toBe("llm");
    expect(res.redactedCount).toBe(1);
    expect(res.recipe.title).toBe("极简倒数日");

    const sentBody = String(fetchMock.mock.calls[0]?.[1]?.body ?? "");
    expect(sentBody).not.toContain("test@163.com");
    expect(sentBody).toContain("[已脱敏邮箱]");
  });

  it("falls back cleanly with warning when LLM returns non-2xx", async () => {
    process.env.LLM_API_KEY = "test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("rate limited", { status: 429 }));

    const res = await extractRecipeWithAI("我：帮我用豆包 MarsCode 做一个像素番茄钟网页。");
    expect(res.mode).toBe("heuristic");
    expect(res.warning).toContain("429");
  });
});