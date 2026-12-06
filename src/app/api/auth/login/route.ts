import { NextResponse } from "next/server";
import { createSession, setSessionCookie, verifyPassword } from "@/lib/auth";
import {
  getDb,
  getUserInteractions,
  getUserLinkedProviders,
  hasLocalPassword,
  mapUserRow,
  mergeLocalInteractions,
  type DbUserRow,
} from "@/lib/db";

export async function POST(req: Request) {
  const db = await getDb();
  if (!db) {
    return NextResponse.json({ error: "账号服务暂未就绪，请稍后再试" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求参数格式错误" }, { status: 400 });
  }

  const identifier = String(body.identifier ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const likedIds = Array.isArray(body.likedIds) ? (body.likedIds as number[]) : undefined;
  const bookmarkedIds = Array.isArray(body.bookmarkedIds)
    ? (body.bookmarkedIds as number[])
    : undefined;

  if (!identifier || !password) {
    return NextResponse.json({ error: "请输入邮箱或用户名以及密码" }, { status: 400 });
  }

  const cleanHandle = identifier.replace(/^@/, "");
  const row = await db
    .prepare("SELECT * FROM users WHERE email = ? OR handle = ? LIMIT 1")
    .bind(identifier, cleanHandle)
    .first<DbUserRow>();

  if (!row) {
    return NextResponse.json({ error: "账号或密码不正确" }, { status: 401 });
  }

  if (!hasLocalPassword(row.password_hash)) {
    return NextResponse.json(
      { error: "该账号通过第三方平台创建，请使用对应第三方按钮登录，或在登录后设置密码" },
      { status: 400 },
    );
  }

  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "账号或密码不正确" }, { status: 401 });
  }

  await mergeLocalInteractions(db, row.id, likedIds, bookmarkedIds);
  const token = await createSession(db, row.id);
  const [interactions, linked] = await Promise.all([
    getUserInteractions(db, row.id),
    getUserLinkedProviders(db, row.id),
  ]);

  const res = NextResponse.json({
    user: mapUserRow(row, linked),
    likedIds: interactions.likedIds,
    bookmarkedIds: interactions.bookmarkedIds,
  });
  setSessionCookie(res, token);
  return res;
}
