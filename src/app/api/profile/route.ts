import { NextResponse } from "next/server";
import {
  AVATAR_COLORS,
  getCurrentUser,
  hashPassword,
  validateDisplayName,
  validatePassword,
  verifyPassword,
} from "@/lib/auth";
import { getUserLinkedProviders, hasLocalPassword, mapUserRow, type DbUserRow } from "@/lib/db";
import { isSafeHttpUrl } from "@/lib/validation";

export async function PATCH(req: Request) {
  const { user, row, db } = await getCurrentUser();
  if (!user || !row || !db) {
    return NextResponse.json({ error: "请先登录后再修改资料" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求参数格式错误" }, { status: 400 });
  }

  const displayName =
    body.displayName !== undefined ? String(body.displayName).trim() : user.displayName;
  const bio = body.bio !== undefined ? String(body.bio).trim().slice(0, 160) : user.bio;
  const website = body.website !== undefined ? String(body.website).trim() : user.website;
  const githubHandle =
    body.githubHandle !== undefined
      ? String(body.githubHandle)
          .trim()
          .replace(/^@/, "")
          .replace(/^https?:\/\/github\.com\//i, "")
          .replace(/\/.*$/, "")
          .slice(0, 39)
      : user.githubHandle;
  const favoriteAgent =
    body.favoriteAgent !== undefined
      ? String(body.favoriteAgent).trim().slice(0, 40)
      : user.favoriteAgent;
  const favoriteModel =
    body.favoriteModel !== undefined
      ? String(body.favoriteModel).trim().slice(0, 48)
      : user.favoriteModel;
  const rawColor =
    body.avatarColor !== undefined ? String(body.avatarColor).trim() : user.avatarColor;
  const avatarColor = (AVATAR_COLORS as readonly string[]).includes(rawColor)
    ? rawColor
    : user.avatarColor;

  const nameErr = validateDisplayName(displayName);
  if (nameErr) {
    return NextResponse.json({ error: nameErr }, { status: 400 });
  }
  if (website && !isSafeHttpUrl(website)) {
    return NextResponse.json({ error: "个人主页链接需以 https:// 或 http:// 开头" }, { status: 400 });
  }
  if (githubHandle && !/^[a-zA-Z0-9-]+$/.test(githubHandle)) {
    return NextResponse.json({ error: "GitHub 用户名仅支持字母、数字与连字符" }, { status: 400 });
  }

  let nextPasswordHash = row.password_hash;
  const newPassword = String(body.newPassword ?? "");
  if (newPassword) {
    if (hasLocalPassword(row.password_hash)) {
      const currentPassword = String(body.currentPassword ?? "");
      const ok = await verifyPassword(currentPassword, row.password_hash);
      if (!ok) {
        return NextResponse.json({ error: "当前密码不正确" }, { status: 400 });
      }
    }
    const passErr = validatePassword(newPassword);
    if (passErr) {
      return NextResponse.json({ error: passErr }, { status: 400 });
    }
    nextPasswordHash = await hashPassword(newPassword);
  }

  const updatedAt = new Date().toISOString();
  await db
    .prepare(
      `UPDATE users
       SET display_name = ?, bio = ?, avatar_color = ?, website = ?, github_handle = ?,
           favorite_agent = ?, favorite_model = ?, password_hash = ?, updated_at = ?
       WHERE id = ?`,
    )
    .bind(
      displayName,
      bio,
      avatarColor,
      website,
      githubHandle,
      favoriteAgent,
      favoriteModel,
      nextPasswordHash,
      updatedAt,
      user.id,
    )
    .run();

  const updated = await db
    .prepare("SELECT * FROM users WHERE id = ?")
    .bind(user.id)
    .first<DbUserRow>();
  const linked = await getUserLinkedProviders(db, user.id);

  return NextResponse.json({
    user: updated ? mapUserRow(updated, linked) : user,
  });
}
