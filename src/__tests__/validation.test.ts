import { describe, expect, it } from "vitest";
import {
  isSafeHttpUrl,
  isValidWxCommand,
  slugifyTitle,
  validateWorkSubmission,
} from "@/lib/validation";

describe("validation & security guards", () => {
  it("accepts http/https URLs and rejects dangerous protocols", () => {
    expect(isSafeHttpUrl("https://example.com/demo")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:3000")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("vbscript:msgbox(1)")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
    expect(isSafeHttpUrl("")).toBe(false);
  });

  it("validates WeChat miniprogram command format", () => {
    expect(isValidWxCommand("#小程序://冰箱急救/demo-8f2a9c")).toBe(true);
    expect(isValidWxCommand("#小程序://有 空格")).toBe(false);
    expect(isValidWxCommand("https://weixin.qq.com")).toBe(false);
  });

  it("generates URL-safe slugs for both English and Chinese-only titles", () => {
    expect(slugifyTitle("Pixel Pomodoro Forest")).toBe("pixel-pomodoro-forest");
    const zhSlug = slugifyTitle("冰箱剩菜急救指南");
    expect(zhSlug).toMatch(/^vibe-[a-z0-9]+$/);
  });

  it("rejects unsafe links and missing required fields", () => {
    const res = validateWorkSubmission({
      title: "a",
      summary: "太短",
      type: "web",
      scene: "效率工具",
      tools: [],
      links: { liveUrl: "javascript:alert(1)" },
      promptSteps: [],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("accepts a complete valid web work submission", () => {
    const res = validateWorkSubmission({
      title: "灵感闪念墙",
      summary: "极简暗夜风格闪念卡片记录工具，支持一键导出 Markdown 日报。",
      type: "web",
      scene: "效率工具",
      tools: ["Cursor", "v0"],
      model: "Claude 3.7 Sonnet",
      duration: "25 分钟",
      author: "测试创作者",
      links: { liveUrl: "https://example.com/flash-wall" },
      highlights: ["零后端依赖"],
      promptSteps: [
        {
          step: 1,
          stage: "Step 1 · 冷启动架构",
          title: "搭出卡片墙",
          prompt: "请帮我用 Next.js 做一个「{{灵感闪念墙}}」，数据存 localStorage。",
        },
      ],
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.isLocalDraft).toBe(true);
      expect(res.data.badgeText).toBe("可在线玩");
      expect(res.data.authorHandle).toMatch(/^@/);
    }
  });
});