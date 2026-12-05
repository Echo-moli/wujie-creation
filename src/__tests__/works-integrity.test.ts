import { describe, expect, it } from "vitest";
import { resolveUniqueDraftSlug, workRepository } from "@/lib/repository";
import { isSafeHttpUrl, isValidWxCommand } from "@/lib/validation";

describe("works repository integrity", () => {
  it("handles empty or populated real works safely with valid metadata", () => {
    const works = workRepository.listWorks();
    const slugs = new Set<string>();

    for (const work of works) {
      expect(slugs.has(work.slug)).toBe(false);
      slugs.add(work.slug);
      expect(work.promptSteps.length).toBeGreaterThanOrEqual(1);
      expect(work.health).toBeDefined();

      if (work.links.liveUrl) expect(isSafeHttpUrl(work.links.liveUrl)).toBe(true);
      if (work.links.wxQrUrl) expect(isSafeHttpUrl(work.links.wxQrUrl)).toBe(true);
      if (work.links.wxCommand) expect(isValidWxCommand(work.links.wxCommand)).toBe(true);
    }
  });

  it("keeps unique draft slugs intact when no collision exists", () => {
    expect(resolveUniqueDraftSlug("my-unique-work")).toBe("my-unique-work");
  });
});