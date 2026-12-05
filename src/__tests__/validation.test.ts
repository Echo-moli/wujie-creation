import { describe, expect, it } from "vitest";
import {
  isSafeHttpUrl,
  isValidWxCommand,
  slugifyTitle,
  validateWorkSubmission,
} from "@/lib/validation";

describe("validation helpers", () => {
  it("validates http/https URLs and blocks unsafe schemes", () => {
    expect(isSafeHttpUrl("https://example.com/demo")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,hi")).toBe(false);
  });

  it("validates WeChat mini-program command syntax", () => {
    expect(isValidWxCommand("#小程序://我的工具/abc123")).toBe(true);
    expect(isValidWxCommand("#小程序://带 空格")).toBe(false);
    expect(isValidWxCommand("https://example.com")).toBe(false);
  });

  it("generates stable slugs for Chinese titles", () => {
    const slug = slugifyTitle("极简倒数日");
    expect(slug).toMatch(/^work-[a-z0-9]+$/);
  });

  it("accepts valid domestic-tool submission and rejects missing link", () => {
    const ok = validateWorkSubmission({
      title: "极简倒数日",
      summary: "帮普通人记录考研、发薪与纪念日的极简倒数日工具。",
      type: "web",
      scene: "效率工具",
      tools: ["Trae", "通义灵码"],
      model: "DeepSeek",
      duration: "25 分钟",
      author: "小明",
      links: { liveUrl: "https://example.com/countdown" },
      highlights: ["本地保存"],
      promptSteps: [{ step: 1, stage: "第 1 步", title: "搭初版", prompt: "帮我做一个倒数日网页。" }],
    });
    expect(ok.ok).toBe(true);

    const bad = validateWorkSubmission({
      title: "极简倒数日",
      summary: "帮普通人记录考研、发薪与纪念日的极简倒数日工具。",
      type: "miniprogram",
      scene: "效率工具",
      tools: ["Trae"],
      model: "DeepSeek",
      duration: "25 分钟",
      author: "小明",
      links: {},
      highlights: [],
      promptSteps: [{ step: 1, stage: "第 1 步", title: "搭初版", prompt: "帮我做一个倒数日小程序。" }],
    });
    expect(bad.ok).toBe(false);
  });
});