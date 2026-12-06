import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const { user, db } = await getCurrentUser();
  if (!user || !db) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求参数格式错误" }, { status: 400 });
  }

  const workId = Number(body.workId);
  const kind = body.kind === "like" || body.kind === "bookmark" ? body.kind : null;
  const active = Boolean(body.active);

  if (!Number.isInteger(workId) || workId <= 0 || !kind) {
    return NextResponse.json({ error: "参数无效" }, { status: 400 });
  }

  if (active) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO user_interactions (user_id, work_id, kind, created_at) VALUES (?, ?, ?, ?)",
      )
      .bind(user.id, workId, kind, new Date().toISOString())
      .run();
  } else {
    await db
      .prepare("DELETE FROM user_interactions WHERE user_id = ? AND work_id = ? AND kind = ?")
      .bind(user.id, workId, kind)
      .run();
  }

  return NextResponse.json({ ok: true, workId, kind, active });
}
