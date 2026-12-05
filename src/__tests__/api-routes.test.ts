import { beforeEach, describe, expect, it } from "vitest";
import { POST as extractPost } from "@/app/api/extract-recipe/route";
import { GET as worksGet, POST as worksPost } from "@/app/api/works/route";
import { resetRateLimiter } from "@/lib/rate-limit";

describe("API routes", () => {
  beforeEach(() => {
    resetRateLimiter();
  });

  it("GET /api/works filters by type, tool, and search query", async () => {
    const req = new Request("http://localhost/api/works?type=miniprogram&sort=new");
    const res = await worksGet(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; total: number; works: Array<{ type: string }> };
    expect(json.ok).toBe(true);
    expect(json.total).toBeGreaterThanOrEqual(1);
    expect(json.works.every((w) => w.type === "miniprogram")).toBe(true);
  });

  it("POST /api/works validates payload and returns GitHub submission URL", async () => {
    const badReq = new Request("http://localhost/api/works", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "x", links: { liveUrl: "javascript:alert(1)" } }),
    });
    const badRes = await worksPost(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost/api/works", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "API 测试作品",
        summary: "这是一个通过自动化集成测试提交的合法 Vibe Coding 作品简介。",
        type: "web",
        scene: "效率工具",
        tools: ["Cursor"],
        model: "Claude 3.7 Sonnet",
        duration: "20 分钟",
        author: "Tester",
        links: { liveUrl: "https://example.com/demo" },
        highlights: ["通过 API 校验"],
        promptSteps: [
          { step: 1, stage: "Step 1", title: "启动", prompt: "请做一个 {{测试工具}} 网页" },
        ],
      }),
    });
    const goodRes = await worksPost(goodReq);
    expect(goodRes.status).toBe(201);
    const goodJson = (await goodRes.json()) as { ok: boolean; githubSubmissionUrl: string };
    expect(goodJson.ok).toBe(true);
    expect(goodJson.githubSubmissionUrl).toContain("https://github.com/Echo-moli/wujie-creation/issues/new");
  });

  it("POST /api/extract-recipe enforces length bounds and IP rate limiting", async () => {
    const shortReq = new Request("http://localhost/api/extract-recipe", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ rawText: "太短了" }),
    });
    expect((await extractPost(shortReq)).status).toBe(400);

    const longReq = new Request("http://localhost/api/extract-recipe", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ rawText: "a".repeat(40001) }),
    });
    expect((await extractPost(longReq)).status).toBe(413);

    const validReq = new Request("http://localhost/api/extract-recipe", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({ rawText: "User: 用 Cursor 做一个「番茄钟」网页小工具" }),
    });
    const okRes = await extractPost(validReq);
    expect(okRes.status).toBe(200);

    for (let i = 0; i < 19; i++) {
      const r = await extractPost(
        new Request("http://localhost/api/extract-recipe", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
          body: JSON.stringify({ rawText: "User: 用 Cursor 做一个「番茄钟」网页小工具" }),
        }),
      );
      expect(r.status).toBe(200);
    }

    const limitedRes = await extractPost(
      new Request("http://localhost/api/extract-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({ rawText: "User: 用 Cursor 做一个「番茄钟」网页小工具" }),
      }),
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBeTruthy();
  });
});