import { NextResponse } from "next/server";
import { buildGitHubSubmissionUrl, workRepository } from "@/lib/repository";
import { validateWorkSubmission } from "@/lib/validation";
import type { SceneCategory, ToolName, WorkSubmissionInput, WorkType } from "@/types/work";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as WorkType | null;
  const tool = searchParams.get("tool") as ToolName | null;
  const scene = searchParams.get("scene") as SceneCategory | null;
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let works = workRepository.listWorks();
  if (type) works = works.filter((w) => w.type === type);
  if (tool) works = works.filter((w) => w.tools.includes(tool));
  if (scene) works = works.filter((w) => w.scene === scene);
  if (q) {
    works = works.filter((w) =>
      `${w.title} ${w.summary} ${w.author} ${w.tools.join(" ")} ${w.scene}`.toLowerCase().includes(q),
    );
  }

  return NextResponse.json({ ok: true, count: works.length, works });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<WorkSubmissionInput>;
    const validated = validateWorkSubmission(body);
    if (!validated.ok) {
      return NextResponse.json({ ok: false, errors: validated.errors }, { status: 400 });
    }

    return NextResponse.json(
      {
        ok: true,
        work: validated.data,
        githubSubmissionUrl: buildGitHubSubmissionUrl(validated.data),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, errors: ["提交的数据格式不正确，请刷新页面后重试"] },
      { status: 400 },
    );
  }
}