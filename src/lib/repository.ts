import healthReport from "@/data/health-report.json";
import { WORKS } from "@/data/works";
import { applyVariables, TYPE_LABEL } from "@/lib/utils";
import type { CreatorProfile, ToolName, WorkHealth, WorkItem } from "@/types/work";

export const LOCAL_DRAFTS_KEY = "wujie_local_drafts_v1";

type HealthReportShape = {
  generatedAt: string;
  checks: Record<string, WorkHealth>;
};

const report = healthReport as HealthReportShape;

export interface WorkRepository {
  listWorks(): WorkItem[];
  getWorkBySlug(slug: string): WorkItem | undefined;
  listCreators(): CreatorProfile[];
  getCreatorByHandle(handle: string): CreatorProfile | undefined;
}

function attachHealth(work: WorkItem): WorkItem {
  const health = report.checks?.[work.slug];
  return health ? { ...work, health } : work;
}

class StaticHybridRepository implements WorkRepository {
  listWorks(): WorkItem[] {
    return WORKS.map(attachHealth);
  }

  getWorkBySlug(slug: string): WorkItem | undefined {
    const found = WORKS.find((w) => w.slug === slug);
    return found ? attachHealth(found) : undefined;
  }

  listCreators(): CreatorProfile[] {
    const map = new Map<string, WorkItem[]>();
    for (const work of this.listWorks()) {
      const handle = (work.authorHandle || `@${work.author}`).toLowerCase();
      const bucket = map.get(handle) || [];
      bucket.push(work);
      map.set(handle, bucket);
    }

    return Array.from(map.entries())
      .map(([handle, works]) => {
        const toolCounts = new Map<ToolName, number>();
        let totalLikes = 0;
        let totalBookmarks = 0;
        for (const w of works) {
          totalLikes += w.likes;
          totalBookmarks += w.bookmarks;
          for (const t of w.tools) {
            toolCounts.set(t, (toolCounts.get(t) || 0) + 1);
          }
        }
        const topTools = Array.from(toolCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([t]) => t)
          .slice(0, 4);

        return {
          handle,
          displayName: works[0]?.author || handle,
          works,
          totalLikes,
          totalBookmarks,
          topTools,
        };
      })
      .sort((a, b) => b.totalLikes - a.totalLikes);
  }

  getCreatorByHandle(handle: string): CreatorProfile | undefined {
    const normalized = handle.startsWith("@") ? handle.toLowerCase() : `@${handle.toLowerCase()}`;
    return this.listCreators().find((c) => c.handle === normalized);
  }
}

export const workRepository: WorkRepository = new StaticHybridRepository();

export function resolveUniqueDraftSlug(slug: string): string {
  const builtInSlugs = new Set(WORKS.map((w) => w.slug));
  if (!builtInSlugs.has(slug)) return slug;
  const suffix = Date.now().toString(36).slice(-4);
  return `${slug}-draft-${suffix}`;
}

export function loadLocalDrafts(): WorkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is WorkItem => Boolean(item && typeof item === "object" && "slug" in item));
  } catch {
    return [];
  }
}

export function saveLocalDraft(work: WorkItem): WorkItem[] {
  const safeSlug = resolveUniqueDraftSlug(work.slug);
  const safeWork: WorkItem = { ...work, slug: safeSlug, isLocalDraft: true };
  const existing = loadLocalDrafts().filter((w) => w.slug !== safeSlug);
  const next = [safeWork, ...existing];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export function deleteLocalDraft(slug: string): WorkItem[] {
  const next = loadLocalDrafts().filter((w) => w.slug !== slug);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export function formatRecipeAsMarkdown(
  work: WorkItem,
  varValues: Record<string, string> = {},
): string {
  const lines: string[] = [
    `# ${work.title} — 无界造物 WUJIE Prompt 实战配方`,
    "",
    `> ${work.summary}`,
    "",
    `- **形态**：${TYPE_LABEL[work.type]}`,
    `- **场景**：${work.scene}`,
    `- **工具栈**：${work.tools.join(" + ")}`,
    `- **模型**：${work.model} · 耗时 ${work.duration} · ${work.turns} 轮对话`,
    `- **作者**：${work.author}${work.authorHandle ? ` (${work.authorHandle})` : ""}`,
    "",
    "## 分步 Prompt 菜谱",
    "",
  ];

  for (const step of work.promptSteps) {
    lines.push(`### ${step.stage}：${step.title}`);
    lines.push("");
    lines.push("```text");
    lines.push(applyVariables(step.prompt, varValues));
    lines.push("```");
    if (step.tip) {
      lines.push(`> 💡 避坑提示：${step.tip}`);
    }
    lines.push("");
  }

  if (work.ruleFiles && work.ruleFiles.length > 0) {
    lines.push("## 全局规则文件");
    lines.push("");
    for (const rf of work.ruleFiles) {
      lines.push(`### ${rf.filename}`);
      lines.push("");
      lines.push("```markdown");
      lines.push(rf.content);
      lines.push("```");
      lines.push("");
    }
  }

  return lines.join("\n").trim() + "\n";
}

export function buildGitHubSubmissionUrl(work: WorkItem): string {
  const cleanWork: WorkItem = { ...work, isLocalDraft: undefined };
  const title = `[作品投稿] ${work.title} (${TYPE_LABEL[work.type]})`;
  const body = [
    "### 无界造物 WUJIE 作品投稿",
    "",
    "以下结构化 JSON 由 `/submit` 投稿工坊自动校验生成：",
    "",
    "```json",
    JSON.stringify(cleanWork, null, 2),
    "```",
  ].join("\n");

  const params = new URLSearchParams({
    title,
    body: body.slice(0, 5500),
    labels: "submission",
  });
  return `https://github.com/Echo-moli/wujie-creation/issues/new?${params.toString()}`;
}