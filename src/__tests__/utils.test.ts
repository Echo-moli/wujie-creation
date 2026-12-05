import { describe, expect, it } from "vitest";
import { applyVariables, coverHue, extractVariables, formatCount } from "@/lib/utils";

describe("utils", () => {
  it("extracts unique trimmed variable names across multiple prompts", () => {
    const vars = extractVariables([
      "做一个「{{ 主题 }}」工具，配色 {{主色}}",
      "再给「{{主题}}」加一个 {{ 音效 }} 开关",
    ]);
    expect(vars).toEqual(["主题", "主色", "音效"]);
  });

  it("returns empty array for prompts without variables", () => {
    expect(extractVariables(["普通文本", ""])).toEqual([]);
  });

  it("replaces filled variables and preserves unfilled placeholders", () => {
    const out = applyVariables("构建 {{产品名}} 使用 {{配色}}", {
      产品名: "像素番茄钟",
      配色: "   ",
    });
    expect(out).toBe("构建 像素番茄钟 使用 {{配色}}");
  });

  it("formats counts across boundaries", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(999)).toBe("999");
    expect(formatCount(1000)).toBe("1k");
    expect(formatCount(1540)).toBe("1.5k");
    expect(formatCount(10000)).toBe("1万");
    expect(formatCount(23500)).toBe("2.4万");
  });

  it("computes deterministic hue in [0, 360)", () => {
    const h1 = coverHue("pixel-pomodoro-forest");
    const h2 = coverHue("pixel-pomodoro-forest");
    expect(h1).toBe(h2);
    expect(h1).toBeGreaterThanOrEqual(0);
    expect(h1).toBeLessThan(360);
  });
});