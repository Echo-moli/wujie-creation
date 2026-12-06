import { getEnvString } from "@/lib/db";
import type { OAuthProviderId, OAuthProviderStatus } from "@/types/user";

export const OAUTH_STATE_COOKIE = "wujie_oauth_state";

export interface OAuthProviderMeta {
  id: OAuthProviderId;
  label: string;
  shortLabel: string;
  region: "domestic" | "global";
  clientIdEnv: string;
  clientSecretEnv: string;
}

export const OAUTH_PROVIDERS: readonly OAuthProviderMeta[] = [
  {
    id: "github",
    label: "GitHub 账号登录",
    shortLabel: "GitHub",
    region: "global",
    clientIdEnv: "GITHUB_CLIENT_ID",
    clientSecretEnv: "GITHUB_CLIENT_SECRET",
  },
  {
    id: "google",
    label: "Google 账号登录",
    shortLabel: "Google",
    region: "global",
    clientIdEnv: "GOOGLE_CLIENT_ID",
    clientSecretEnv: "GOOGLE_CLIENT_SECRET",
  },
  {
    id: "gitee",
    label: "Gitee 码云登录",
    shortLabel: "Gitee 码云",
    region: "domestic",
    clientIdEnv: "GITEE_CLIENT_ID",
    clientSecretEnv: "GITEE_CLIENT_SECRET",
  },
  {
    id: "wechat",
    label: "微信扫码登录",
    shortLabel: "微信",
    region: "domestic",
    clientIdEnv: "WECHAT_APP_ID",
    clientSecretEnv: "WECHAT_APP_SECRET",
  },
  {
    id: "qq",
    label: "QQ 互联登录",
    shortLabel: "QQ",
    region: "domestic",
    clientIdEnv: "QQ_APP_ID",
    clientSecretEnv: "QQ_APP_KEY",
  },
] as const;

export function isOAuthProviderId(value: string): value is OAuthProviderId {
  return OAUTH_PROVIDERS.some((p) => p.id === value);
}

export function getProviderMeta(id: OAuthProviderId): OAuthProviderMeta {
  return OAUTH_PROVIDERS.find((p) => p.id === id) ?? OAUTH_PROVIDERS[0];
}

export async function getProviderCredentials(id: OAuthProviderId): Promise<{
  clientId: string;
  clientSecret: string;
} | null> {
  const meta = getProviderMeta(id);
  const [clientId, clientSecret] = await Promise.all([
    getEnvString(meta.clientIdEnv),
    getEnvString(meta.clientSecretEnv),
  ]);
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export async function listProviderStatuses(): Promise<OAuthProviderStatus[]> {
  const results = await Promise.all(
    OAUTH_PROVIDERS.map(async (p) => {
      const creds = await getProviderCredentials(p.id);
      return {
        id: p.id,
        label: p.label,
        shortLabel: p.shortLabel,
        region: p.region,
        enabled: Boolean(creds),
      };
    }),
  );
  return results;
}

export interface NormalizedOAuthProfile {
  provider: OAuthProviderId;
  providerAccountId: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  preferredHandle: string;
  avatarUrl: string;
  website: string;
  githubHandle: string;
}

function base64Url(bytes: Uint8Array): string {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function generateRandomToken(byteLen = 24): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return base64Url(bytes);
}

export async function sha256Base64Url(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return base64Url(new Uint8Array(digest));
}

export async function buildAuthorizeUrl(params: {
  provider: OAuthProviderId;
  clientId: string;
  callbackUrl: string;
  state: string;
  codeVerifier?: string;
}): Promise<string> {
  const { provider, clientId, callbackUrl, state, codeVerifier } = params;

  if (provider === "google") {
    const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    u.searchParams.set("client_id", clientId);
    u.searchParams.set("redirect_uri", callbackUrl);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("scope", "openid email profile");
    u.searchParams.set("state", state);
    u.searchParams.set("prompt", "select_account");
    if (codeVerifier) {
      u.searchParams.set("code_challenge", await sha256Base64Url(codeVerifier));
      u.searchParams.set("code_challenge_method", "S256");
    }
    return u.toString();
  }

  if (provider === "github") {
    const u = new URL("https://github.com/login/oauth/authorize");
    u.searchParams.set("client_id", clientId);
    u.searchParams.set("redirect_uri", callbackUrl);
    u.searchParams.set("scope", "read:user user:email");
    u.searchParams.set("state", state);
    return u.toString();
  }

  if (provider === "gitee") {
    const u = new URL("https://gitee.com/oauth/authorize");
    u.searchParams.set("client_id", clientId);
    u.searchParams.set("redirect_uri", callbackUrl);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("scope", "user_info emails");
    u.searchParams.set("state", state);
    return u.toString();
  }

  if (provider === "wechat") {
    const u = new URL("https://open.weixin.qq.com/connect/qrconnect");
    u.searchParams.set("appid", clientId);
    u.searchParams.set("redirect_uri", callbackUrl);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("scope", "snsapi_login");
    u.searchParams.set("state", state);
    return `${u.toString()}#wechat_redirect`;
  }

  // QQ Connect
  const u = new URL("https://graph.qq.com/oauth2.0/authorize");
  u.searchParams.set("response_type", "code");
  u.searchParams.set("client_id", clientId);
  u.searchParams.set("redirect_uri", callbackUrl);
  u.searchParams.set("scope", "get_user_info");
  u.searchParams.set("state", state);
  return u.toString();
}

export async function exchangeCodeForProfile(params: {
  provider: OAuthProviderId;
  code: string;
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
  codeVerifier?: string;
}): Promise<NormalizedOAuthProfile> {
  const { provider, code, clientId, clientSecret, callbackUrl, codeVerifier } = params;

  if (provider === "google") {
    const form = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl,
      grant_type: "authorization_code",
    });
    if (codeVerifier) form.set("code_verifier", codeVerifier);

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string; error?: string };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("Google 授权令牌换取失败");
    }

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const u = (await userRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };
    if (!userRes.ok || !u.sub) throw new Error("获取 Google 用户信息失败");

    const email = (u.email || "").trim().toLowerCase();
    return {
      provider: "google",
      providerAccountId: String(u.sub),
      email,
      emailVerified: Boolean(email && u.email_verified),
      displayName: (u.name || email.split("@")[0] || "Google 用户").slice(0, 24),
      preferredHandle: email.split("@")[0] || `g_${u.sub.slice(-6)}`,
      avatarUrl: u.picture || "",
      website: "",
      githubHandle: "",
    };
  }

  if (provider === "github") {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": "Wujie-Creation-OAuth",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
      }),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("GitHub 授权令牌换取失败");
    }

    const headers = {
      Authorization: `Bearer ${tokenJson.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Wujie-Creation-OAuth",
    };

    const userRes = await fetch("https://api.github.com/user", { headers });
    const u = (await userRes.json()) as {
      id?: number;
      login?: string;
      name?: string;
      email?: string;
      avatar_url?: string;
      blog?: string;
    };
    if (!userRes.ok || !u.id) throw new Error("获取 GitHub 用户信息失败");

    let email = (u.email || "").trim().toLowerCase();
    let emailVerified = false;
    try {
      const emailRes = await fetch("https://api.github.com/user/emails", { headers });
      if (emailRes.ok) {
        const emails = (await emailRes.json()) as Array<{
          email: string;
          primary: boolean;
          verified: boolean;
        }>;
        const best = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified);
        if (best) {
          email = best.email.trim().toLowerCase();
          emailVerified = true;
        }
      }
    } catch {}

    const rawBlog = (u.blog || "").trim();
    const website = rawBlog
      ? /^https?:\/\//i.test(rawBlog)
        ? rawBlog
        : `https://${rawBlog}`
      : "";

    return {
      provider: "github",
      providerAccountId: String(u.id),
      email,
      emailVerified,
      displayName: (u.name || u.login || "GitHub 开发者").slice(0, 24),
      preferredHandle: u.login || `gh_${u.id}`,
      avatarUrl: u.avatar_url || "",
      website,
      githubHandle: u.login || "",
    };
  }

  if (provider === "gitee") {
    const form = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl,
    });
    const tokenRes = await fetch("https://gitee.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: form.toString(),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("Gitee 授权令牌换取失败");
    }

    const userRes = await fetch(
      `https://gitee.com/api/v5/user?access_token=${encodeURIComponent(tokenJson.access_token)}`,
    );
    const u = (await userRes.json()) as {
      id?: number;
      login?: string;
      name?: string;
      email?: string;
      avatar_url?: string;
      blog?: string;
    };
    if (!userRes.ok || !u.id) throw new Error("获取 Gitee 用户信息失败");

    let email = (u.email || "").trim().toLowerCase();
    let emailVerified = Boolean(email);
    if (!email) {
      try {
        const er = await fetch(
          `https://gitee.com/api/v5/emails?access_token=${encodeURIComponent(tokenJson.access_token)}`,
        );
        if (er.ok) {
          const list = (await er.json()) as Array<{ email?: string; state?: string }>;
          const confirmed = list.find((e) => e.email && e.state === "confirmed");
          if (confirmed?.email) {
            email = confirmed.email.trim().toLowerCase();
            emailVerified = true;
          }
        }
      } catch {}
    }

    return {
      provider: "gitee",
      providerAccountId: String(u.id),
      email,
      emailVerified,
      displayName: (u.name || u.login || "Gitee 开发者").slice(0, 24),
      preferredHandle: u.login || `gitee_${u.id}`,
      avatarUrl: u.avatar_url || "",
      website: u.blog && /^https?:\/\//i.test(u.blog) ? u.blog : "",
      githubHandle: "",
    };
  }

  if (provider === "wechat") {
    const tokenUrl = new URL("https://api.weixin.qq.com/sns/oauth2/access_token");
    tokenUrl.searchParams.set("appid", clientId);
    tokenUrl.searchParams.set("secret", clientSecret);
    tokenUrl.searchParams.set("code", code);
    tokenUrl.searchParams.set("grant_type", "authorization_code");

    const tokenRes = await fetch(tokenUrl.toString());
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      openid?: string;
      unionid?: string;
      errcode?: number;
    };
    if (!tokenRes.ok || !tokenJson.access_token || !tokenJson.openid) {
      throw new Error("微信授权令牌换取失败");
    }

    const infoUrl = new URL("https://api.weixin.qq.com/sns/userinfo");
    infoUrl.searchParams.set("access_token", tokenJson.access_token);
    infoUrl.searchParams.set("openid", tokenJson.openid);
    infoUrl.searchParams.set("lang", "zh_CN");

    const infoRes = await fetch(infoUrl.toString());
    const u = (await infoRes.json()) as {
      openid?: string;
      unionid?: string;
      nickname?: string;
      headimgurl?: string;
    };
    const accountId = u.unionid || tokenJson.unionid || u.openid || tokenJson.openid;

    return {
      provider: "wechat",
      providerAccountId: String(accountId),
      email: "",
      emailVerified: false,
      displayName: (u.nickname || "微信用户").slice(0, 24),
      preferredHandle: `wx_${String(accountId).toLowerCase().slice(-8)}`,
      avatarUrl: u.headimgurl || "",
      website: "",
      githubHandle: "",
    };
  }

  // QQ Connect
  const tokenUrl = new URL("https://graph.qq.com/oauth2.0/token");
  tokenUrl.searchParams.set("grant_type", "authorization_code");
  tokenUrl.searchParams.set("client_id", clientId);
  tokenUrl.searchParams.set("client_secret", clientSecret);
  tokenUrl.searchParams.set("code", code);
  tokenUrl.searchParams.set("redirect_uri", callbackUrl);
  tokenUrl.searchParams.set("fmt", "json");

  const tokenRes = await fetch(tokenUrl.toString());
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error("QQ 授权令牌换取失败");
  }

  const meRes = await fetch(
    `https://graph.qq.com/oauth2.0/me?access_token=${encodeURIComponent(tokenJson.access_token)}&fmt=json`,
  );
  const meJson = (await meRes.json()) as { openid?: string };
  if (!meRes.ok || !meJson.openid) {
    throw new Error("获取 QQ OpenID 失败");
  }

  const infoUrl = new URL("https://graph.qq.com/user/get_user_info");
  infoUrl.searchParams.set("access_token", tokenJson.access_token);
  infoUrl.searchParams.set("oauth_consumer_key", clientId);
  infoUrl.searchParams.set("openid", meJson.openid);

  const infoRes = await fetch(infoUrl.toString());
  const infoJson = (await infoRes.json()) as {
    nickname?: string;
    figureurl_qq_2?: string;
    figureurl_qq_1?: string;
  };

  return {
    provider: "qq",
    providerAccountId: meJson.openid,
    email: "",
    emailVerified: false,
    displayName: (infoJson.nickname || "QQ 用户").slice(0, 24),
    preferredHandle: `qq_${meJson.openid.toLowerCase().slice(-8)}`,
    avatarUrl: infoJson.figureurl_qq_2 || infoJson.figureurl_qq_1 || "",
    website: "",
    githubHandle: "",
  };
}
