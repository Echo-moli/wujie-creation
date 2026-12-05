import { afterEach, describe, expect, it } from "vitest";
import { POST as extractPost } from "@/app/api/extract-recipe/route";
import { GET as worksGet, POST as worksPost } from "@/app/api/works/route";
import { resetRateLimiter } from "@/lib/rate-limit";

describe("API routes", () => {
  afterEach(() => {
    resetRateLimiter();
  });

  it("GET /api/works returns valid list shape", async () => {
    const resp = await worksGet(new Request("http://localhost/api/works"));
    expect(resp.status).toBe(200);
    const json = (await resp.json()) as { ok: boolean; count: number; works: unknown[] };
    expect(json.ok).toBe(true);
    expect(Array.isArray(json.works)).toBe(true);
    expect(json.count).toBe(json.works.length);
  });

  it("POST /api/works validates submission with domestic tools", async () => {
    const resp = await worksPost(
      new Request("http://localhost/api/works", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "测试小工具",
          summary: "这是一个给普通人用的极简倒计时网页工具。",
          type: "web",
          scene: "效率工具",
          tools: ["Trae"],
          model: "DeepSeek",
          duration: "20 分钟",
          author: "小明",
          links: { liveUrl: "https://example.com/tool" },
          highlights: ["打开即用"],
          promptSteps: [{ step: 1, stage: "第 1 步", title: "做初版", prompt: "做一个极简倒计时网页。" }],
        }),
      }),
    );
    expect(resp.status).toBe(201);
  });

  it("POST /api/extract-recipe redacts sensitive info and enforces rate limit", async () => {
    const resp = await extractPost(
      new Request("http://localhost/api/extract-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "1.2.3.4" },
        body: JSON.stringify({
          rawText: "我：用 Trae 做一个极简日程表网页，手机号 13800138000",
        }),
      }),
    );
    expect(resp.status).toBe(200);
    const json = (await resp.json()) as { ok: boolean; redactedCount: number };
    expect(json.ok).toBe(true);
    expect(json.redactedCount).toBe(1);

    // Exhaust remaining 19 requests for same IP
    for (let i = 0; i < 19; i++) {
      await extractPost(
        new Request("http://localhost/api/extract-recipe", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": "1.2.3.4" },
          body: JSON.stringify({ rawText: "我：用 Trae 做一个简单的计时器网页工具。" }),
        }),
      );
    }

    const limited = await extractPost(
      new Request("http://localhost/api/extract-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "1.2.3.4" },
        body: JSON.stringify({ rawText: "我：用 Trae 做一个简单的计时器网页工具。" }),
      }),
    );
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
  });
});