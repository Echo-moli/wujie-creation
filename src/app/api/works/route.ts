import { NextResponse } from "next/server";
import { buildGitHubSubmissionUrl, workRepository } from "@/lib/repository";
import { validateWorkSubmission } from "@/lib/validation";
import type { WorkSubmissionInput } from "@/types/work";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const tool = searchParams.get("tool");
  const scene = searchParams.get("scene");
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") === "new" ? "new" : "hot";

  let list = workRepository.listWorks();

  if (type && type !== "all") list = list.filter((w) => w.type === type);
  if (tool && tool !== "all") list = list.filter((w) => w.tools.includes(tool as never));
  if (scene && scene !== "all") list = list.filter((w) => w.scene === scene);
  if (q) {
    list = list.filter((w) =>
      `${w.title} ${w.summary} ${w.author} ${w.tools.join(" ")} ${w.scene}`
        .toLowerCase()
        .includes(q),
    );
  }

  list = [...list].sort((a, b) => {
    if (sort === "new") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return b.likes + b.bookmarks * 2 - (a.likes + a.bookmarks * 2);
  });

  return NextResponse.json({
    ok: true,
    total: list.length,
    works: list,
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<WorkSubmissionInput>;
    const validated = validateWorkSubmission(payload);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, errors: validated.errors },
        { status: 400 },
      );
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
      { ok: false, errors: ["请求体格式不正确，请提交合法 JSON"] },
      { status: 400 },
    );
  }
}