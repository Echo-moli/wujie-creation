import { describe, expect, it } from "vitest";
import { formatRecipeAsMarkdown, resolveUniqueDraftSlug, workRepository } from "@/lib/repository";
import { isSafeHttpUrl, isValidWxCommand } from "@/lib/validation";

describe("works dataset & repository integrity", () => {
  const works = workRepository.listWorks();

  it("contains works with unique ids and slugs", () => {
    expect(works.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(works.map((w) => w.id));
    const slugs = new Set(works.map((w) => w.slug));
    expect(ids.size).toBe(works.length);
    expect(slugs.size).toBe(works.length);
  });

  it("ensures every work has valid links and non-empty prompt steps", () => {
    for (const w of works) {
      expect(w.promptSteps.length).toBeGreaterThan(0);
      if (w.links.liveUrl) expect(isSafeHttpUrl(w.links.liveUrl)).toBe(true);
      if (w.links.demoUrl) expect(isSafeHttpUrl(w.links.demoUrl)).toBe(true);
      if (w.links.iosUrl) expect(isSafeHttpUrl(w.links.iosUrl)).toBe(true);
      if (w.links.androidUrl) expect(isSafeHttpUrl(w.links.androidUrl)).toBe(true);
      if (w.links.storeUrl) expect(isSafeHttpUrl(w.links.storeUrl)).toBe(true);
      if (w.links.wxCommand) expect(isValidWxCommand(w.links.wxCommand)).toBe(true);
    }
  });

  it("aggregates creator profiles and exports full Markdown playbook", () => {
    const creators = workRepository.listCreators();
    expect(creators.length).toBeGreaterThan(0);

    const first = works[0];
    const md = formatRecipeAsMarkdown(first, { 像素番茄钟: "太空专注钟" });
    expect(md).toContain(first.title);
    expect(md).toContain("太空专注钟");
    expect(md).toContain("## 分步 Prompt 菜谱");
  });

  it("disambiguates local draft slugs colliding with built-in works", () => {
    const existingSlug = works[0].slug;
    const resolved = resolveUniqueDraftSlug(existingSlug);
    expect(resolved).not.toBe(existingSlug);
    expect(resolved.startsWith(`${existingSlug}-draft-`)).toBe(true);
    expect(resolveUniqueDraftSlug("brand-new-vibe-work")).toBe("brand-new-vibe-work");
  });

  it("attaches health report entries to every built-in work", () => {
    for (const w of works) {
      expect(w.health).toBeDefined();
      expect(["healthy", "degraded", "expired"]).toContain(w.health?.status);
      expect(w.health?.checkedAt).toBeTruthy();
    }
  });
});
