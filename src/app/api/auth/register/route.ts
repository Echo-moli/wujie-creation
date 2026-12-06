import { NextResponse } from "next/server";
import {
  AVATAR_COLORS,
  createSession,
  hashPassword,
  normalizeEmail,
  normalizeHandle,
  setSessionCookie,
  validateDisplayName,
  validateEmail,
  validateHandle,
  validatePassword,
} from "@/lib/auth";
import { getDb, getUserInteractions, mapUserRow, mergeLocalInteractions, type DbUserRow } from "@/lib/db";

const RESERVED_HANDLES = new Set([
  "admin",
  "root",
  "system",
  "support",
  "official",
  "login",
  "register",
  "profile",
  "explore",
  "submit",
  "collections",
  "api",
]);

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

  const email = normalizeEmail(String(body.email ?? ""));
  const handle = normalizeHandle(String(body.handle ?? ""));
  const displayName = String(body.displayName ?? "").trim();
  const password = String(body.password ?? "");
  const likedIds = Array.isArray(body.likedIds) ? (body.likedIds as number[]) : undefined;
  const bookmarkedIds = Array.isArray(body.bookmarkedIds)
    ? (body.bookmarkedIds as number[])
    : undefined;

  if (!validateEmail(email)) {
    return NextResponse.json({ error: "请输入有效的邮箱地址" }, { status: 400 });
  }
  if (!validateHandle(handle) || RESERVED_HANDLES.has(handle)) {
    return NextResponse.json(
      { error: "用户名需为 3–24 位小写字母、数字、下划线或连字符，且不能使用保留词" },
      { status: 400 },
    );
  }
  const nameErr = validateDisplayName(displayName);
  if (nameErr) {
    return NextResponse.json({ error: nameErr }, { status: 400 });
  }
  const passErr = validatePassword(password);
  if (passErr) {
    return NextResponse.json({ error: passErr }, { status: 400 });
  }

  const existing = await db
    .prepare("SELECT email, handle FROM users WHERE email = ? OR handle = ? LIMIT 1")
    .bind(email, handle)
    .first<{ email: string; handle: string }>();

  if (existing) {
    if (existing.email === email) {
      return NextResponse.json({ error: "该邮箱已注册，请直接登录" }, { status: 409 });
    }
    return NextResponse.json({ error: "该用户名已被占用，请换一个试试" }, { status: 409 });
  }

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();
  const avatarColor = AVATAR_COLORS[handle.charCodeAt(0) % AVATAR_COLORS.length];

  await db
    .prepare(
      `INSERT INTO users (
        id, email, handle, display_name, password_hash, bio, avatar_color,
        website, github_handle, favorite_agent, favorite_model, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, '', ?, '', '', '', '', ?, ?)`,
    )
    .bind(id, email, handle, displayName, passwordHash, avatarColor, now, now)
    .run();

  await mergeLocalInteractions(db, id, likedIds, bookmarkedIds);
  const token = await createSession(db, id);
  const row = await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first<DbUserRow>();
  const interactions = await getUserInteractions(db, id);

  const res = NextResponse.json(
    {
      user: row ? mapUserRow(row) : null,
      likedIds: interactions.likedIds,
      bookmarkedIds: interactions.bookmarkedIds,
    },
    { status: 201 },
  );
  setSessionCookie(res, token);
  return res;
}
