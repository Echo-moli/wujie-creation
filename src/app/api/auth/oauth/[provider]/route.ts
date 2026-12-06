import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserLinkedProviders, hasLocalPassword, unlinkOAuthAccount } from "@/lib/db";
import {
  buildAuthorizeUrl,
  generateRandomToken,
  getProviderCredentials,
  isOAuthProviderId,
  OAUTH_STATE_COOKIE,
} from "@/lib/oauth";

const DEFAULT_ORIGIN = "https://wujie.coolmoli.online";

function sanitizeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/profile";
  return raw;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  if (!isOAuthProviderId(provider)) {
    return NextResponse.json({ error: "不支持的登录平台" }, { status: 404 });
  }

  const reqUrl = new URL(req.url);
  const nextPath = sanitizeNext(reqUrl.searchParams.get("next"));
  const mode = reqUrl.searchParams.get("mode") === "link" ? "link" : "login";

  const creds = await getProviderCredentials(provider);
  if (!creds) {
    const fallbackUrl = new URL("/login", reqUrl.origin);
    fallbackUrl.searchParams.set("error", "provider_not_configured");
    return NextResponse.redirect(fallbackUrl);
  }

  const origin =
    reqUrl.origin && !reqUrl.origin.includes("localhost")
      ? reqUrl.origin
      : (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_ORIGIN).replace(/\/+$/, "");
  const callbackUrl = `${origin}/api/auth/oauth/${provider}/callback`;

  const state = generateRandomToken(24);
  const codeVerifier = provider === "google" ? generateRandomToken(32) : undefined;

  const authorizeUrl = await buildAuthorizeUrl({
    provider,
    clientId: creds.clientId,
    callbackUrl,
    state,
    codeVerifier,
  });

  const cookiePayload = JSON.stringify({
    provider,
    state,
    next: nextPath,
    mode,
    codeVerifier: codeVerifier || "",
  });

  const res = NextResponse.redirect(authorizeUrl);
  res.cookies.set(OAUTH_STATE_COOKIE, cookiePayload, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  if (!isOAuthProviderId(provider)) {
    return NextResponse.json({ error: "不支持的登录平台" }, { status: 404 });
  }

  const { user, row, db } = await getCurrentUser();
  if (!user || !row || !db) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const linked = await getUserLinkedProviders(db, user.id);
  if (!linked.includes(provider)) {
    return NextResponse.json({ error: "该平台尚未绑定" }, { status: 400 });
  }

  if (!hasLocalPassword(row.password_hash) && linked.length <= 1) {
    return NextResponse.json(
      { error: "请先设置登录密码或绑定其他平台后再解绑，以免无法登录账号" },
      { status: 400 },
    );
  }

  await unlinkOAuthAccount(db, user.id, provider);
  const updated = await getUserLinkedProviders(db, user.id);
  return NextResponse.json({ ok: true, linkedProviders: updated });
}
