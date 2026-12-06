import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AVATAR_COLORS,
  constantTimeEqualStrings,
  createSession,
  getCurrentUser,
  setSessionCookie,
} from "@/lib/auth";
import {
  ensureUniqueHandle,
  findOAuthAccount,
  getDb,
  linkOAuthAccount,
  type DbUserRow,
} from "@/lib/db";
import {
  exchangeCodeForProfile,
  getProviderCredentials,
  isOAuthProviderId,
  OAUTH_STATE_COOKIE,
} from "@/lib/oauth";

const DEFAULT_ORIGIN = "https://wujie.coolmoli.online";

function redirectWithError(origin: string, path: string, code: string) {
  const target = new URL(path, origin);
  target.searchParams.set("error", code);
  const res = NextResponse.redirect(target);
  res.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  const reqUrl = new URL(req.url);
  const origin =
    reqUrl.origin && !reqUrl.origin.includes("localhost")
      ? reqUrl.origin
      : (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_ORIGIN).replace(/\/+$/, "");

  if (!isOAuthProviderId(provider)) {
    return redirectWithError(origin, "/login", "unsupported_provider");
  }

  const code = reqUrl.searchParams.get("code") || "";
  const state = reqUrl.searchParams.get("state") || "";
  const oauthError = reqUrl.searchParams.get("error");
  if (oauthError || !code || !state) {
    return redirectWithError(origin, "/login", "oauth_cancelled");
  }

  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  if (!rawStateCookie) {
    return redirectWithError(origin, "/login", "oauth_state_expired");
  }

  let parsedState: {
    provider?: string;
    state?: string;
    next?: string;
    mode?: string;
    codeVerifier?: string;
  };
  try {
    parsedState = JSON.parse(rawStateCookie) as typeof parsedState;
  } catch {
    return redirectWithError(origin, "/login", "oauth_state_invalid");
  }

  if (
    parsedState.provider !== provider ||
    !parsedState.state ||
    !constantTimeEqualStrings(parsedState.state, state)
  ) {
    return redirectWithError(origin, "/login", "oauth_state_mismatch");
  }

  const nextPath =
    parsedState.next && parsedState.next.startsWith("/") && !parsedState.next.startsWith("//")
      ? parsedState.next
      : "/profile";
  const isLinkMode = parsedState.mode === "link";

  const creds = await getProviderCredentials(provider);
  const db = await getDb();
  if (!creds || !db) {
    return redirectWithError(origin, isLinkMode ? "/profile" : "/login", "service_unavailable");
  }

  const callbackUrl = `${origin}/api/auth/oauth/${provider}/callback`;

  let profile;
  try {
    profile = await exchangeCodeForProfile({
      provider,
      code,
      clientId: creds.clientId,
      clientSecret: creds.clientSecret,
      callbackUrl,
      codeVerifier: parsedState.codeVerifier || undefined,
    });
  } catch {
    return redirectWithError(origin, isLinkMode ? "/profile" : "/login", "oauth_exchange_failed");
  }

  const existingOAuth = await findOAuthAccount(db, provider, profile.providerAccountId);

  // Case A: Authenticated user explicitly linking a third-party account from /profile
  if (isLinkMode) {
    const { user: currentUser } = await getCurrentUser();
    if (!currentUser) {
      return redirectWithError(origin, "/login", "login_required");
    }
    if (existingOAuth && existingOAuth.user_id !== currentUser.id) {
      return redirectWithError(origin, "/profile", "oauth_already_bound");
    }
    await linkOAuthAccount(db, {
      provider,
      providerAccountId: profile.providerAccountId,
      userId: currentUser.id,
      providerUsername: profile.preferredHandle,
      providerEmail: profile.email,
    });
    if (profile.avatarUrl && !currentUser.avatarUrl) {
      await db
        .prepare("UPDATE users SET avatar_url = ?, updated_at = ? WHERE id = ?")
        .bind(profile.avatarUrl, new Date().toISOString(), currentUser.id)
        .run();
    }
    const okUrl = new URL("/profile", origin);
    okUrl.searchParams.set("linked", provider);
    const res = NextResponse.redirect(okUrl);
    res.cookies.set(OAUTH_STATE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  // Case B: Existing OAuth link -> direct sign-in
  let targetUserId: string | null = existingOAuth?.user_id ?? null;

  // Case C: Match existing user by verified email
  if (!targetUserId && profile.email && profile.emailVerified) {
    const matched = await db
      .prepare("SELECT * FROM users WHERE email = ? LIMIT 1")
      .bind(profile.email)
      .first<DbUserRow>();
    if (matched) {
      targetUserId = matched.id;
      await linkOAuthAccount(db, {
        provider,
        providerAccountId: profile.providerAccountId,
        userId: matched.id,
        providerUsername: profile.preferredHandle,
        providerEmail: profile.email,
      });
      if (profile.avatarUrl && !matched.avatar_url) {
        await db
          .prepare("UPDATE users SET avatar_url = ?, updated_at = ? WHERE id = ?")
          .bind(profile.avatarUrl, new Date().toISOString(), matched.id)
          .run();
      }
    }
  }

  // Case D: Create a brand-new user account automatically
  if (!targetUserId) {
    const userId = crypto.randomUUID();
    const handle = await ensureUniqueHandle(db, profile.preferredHandle || profile.displayName);
    const fallbackEmail = `${provider}_${profile.providerAccountId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28)}@oauth.wujie.local`;
    const emailToStore = profile.email || fallbackEmail;
    const now = new Date().toISOString();
    const avatarColor = AVATAR_COLORS[handle.charCodeAt(0) % AVATAR_COLORS.length];

    await db
      .prepare(
        `INSERT INTO users (
          id, email, handle, display_name, password_hash, bio, avatar_color, avatar_url,
          website, github_handle, favorite_agent, favorite_model, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, ?, '', '', ?, ?)`,
      )
      .bind(
        userId,
        emailToStore,
        handle,
        profile.displayName || handle,
        `oauth_only$${crypto.randomUUID()}`,
        avatarColor,
        profile.avatarUrl,
        profile.website,
        profile.githubHandle,
        now,
        now,
      )
      .run();

    await linkOAuthAccount(db, {
      provider,
      providerAccountId: profile.providerAccountId,
      userId,
      providerUsername: profile.preferredHandle,
      providerEmail: profile.email,
    });
    targetUserId = userId;
  }

  const sessionToken = await createSession(db, targetUserId);
  const res = NextResponse.redirect(new URL(nextPath, origin));
  res.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  setSessionCookie(res, sessionToken);
  return res;
}
