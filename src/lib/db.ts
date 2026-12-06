import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { OAuthProviderId, PublicUserProfile, UserProfile } from "@/types/user";

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface DbUserRow {
  id: string;
  email: string;
  handle: string;
  display_name: string;
  password_hash: string;
  bio: string;
  avatar_color: string;
  avatar_url?: string;
  website: string;
  github_handle: string;
  favorite_agent: string;
  favorite_model: string;
  created_at: string;
  updated_at: string;
}

export interface DbOAuthRow {
  provider: OAuthProviderId;
  provider_account_id: string;
  user_id: string;
  provider_username: string;
  provider_email: string;
  created_at: string;
}

export function hasLocalPassword(passwordHash: string): boolean {
  return Boolean(passwordHash) && !passwordHash.startsWith("oauth_only$");
}

export function mapUserRow(
  row: DbUserRow,
  linkedProviders: OAuthProviderId[] = [],
): UserProfile {
  return {
    id: row.id,
    email: row.email,
    handle: row.handle,
    displayName: row.display_name,
    bio: row.bio || "",
    avatarColor: row.avatar_color || "#4F46E5",
    avatarUrl: row.avatar_url || "",
    website: row.website || "",
    githubHandle: row.github_handle || "",
    favoriteAgent: row.favorite_agent || "",
    favoriteModel: row.favorite_model || "",
    hasPassword: hasLocalPassword(row.password_hash),
    linkedProviders,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPublicProfile(row: DbUserRow): PublicUserProfile {
  return {
    id: row.id,
    handle: row.handle,
    displayName: row.display_name,
    bio: row.bio || "",
    avatarColor: row.avatar_color || "#4F46E5",
    avatarUrl: row.avatar_url || "",
    website: row.website || "",
    githubHandle: row.github_handle || "",
    favoriteAgent: row.favorite_agent || "",
    favoriteModel: row.favorite_model || "",
    createdAt: row.created_at,
  };
}

export async function getRuntimeEnv(): Promise<Record<string, unknown>> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    if (ctx?.env) return ctx.env as Record<string, unknown>;
  } catch {}
  return process.env as unknown as Record<string, unknown>;
}

export async function getEnvString(key: string): Promise<string> {
  const env = await getRuntimeEnv();
  const val = env[key];
  if (typeof val === "string" && val.trim()) return val.trim();
  const pVal = process.env[key];
  return typeof pVal === "string" ? pVal.trim() : "";
}

export async function getDb(): Promise<D1Database | null> {
  try {
    const env = await getRuntimeEnv();
    const db = env?.DB as D1Database | undefined;
    return db ?? null;
  } catch {
    return null;
  }
}

export async function getUserByHandle(
  db: D1Database,
  rawHandle: string,
): Promise<DbUserRow | null> {
  const clean = rawHandle.trim().replace(/^@/, "").toLowerCase();
  if (!clean) return null;
  return db.prepare("SELECT * FROM users WHERE handle = ? LIMIT 1").bind(clean).first<DbUserRow>();
}

export async function getUserLinkedProviders(
  db: D1Database,
  userId: string,
): Promise<OAuthProviderId[]> {
  try {
    const res = await db
      .prepare("SELECT provider FROM oauth_accounts WHERE user_id = ? ORDER BY created_at ASC")
      .bind(userId)
      .all<{ provider: OAuthProviderId }>();
    return (res.results || []).map((r) => r.provider);
  } catch {
    return [];
  }
}

export async function findOAuthAccount(
  db: D1Database,
  provider: OAuthProviderId,
  providerAccountId: string,
): Promise<DbOAuthRow | null> {
  return db
    .prepare("SELECT * FROM oauth_accounts WHERE provider = ? AND provider_account_id = ? LIMIT 1")
    .bind(provider, providerAccountId)
    .first<DbOAuthRow>();
}

export async function linkOAuthAccount(
  db: D1Database,
  params: {
    provider: OAuthProviderId;
    providerAccountId: string;
    userId: string;
    providerUsername: string;
    providerEmail: string;
  },
): Promise<void> {
  await db
    .prepare(
      `INSERT OR REPLACE INTO oauth_accounts (
        provider, provider_account_id, user_id, provider_username, provider_email, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      params.provider,
      params.providerAccountId,
      params.userId,
      params.providerUsername,
      params.providerEmail,
      new Date().toISOString(),
    )
    .run();
}

export async function unlinkOAuthAccount(
  db: D1Database,
  userId: string,
  provider: OAuthProviderId,
): Promise<void> {
  await db
    .prepare("DELETE FROM oauth_accounts WHERE user_id = ? AND provider = ?")
    .bind(userId, provider)
    .run();
}

export async function ensureUniqueHandle(db: D1Database, rawBase: string): Promise<string> {
  const normalized = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/^[^a-z0-9]+/, "")
    .slice(0, 18);
  const base = normalized.length >= 3 ? normalized : `maker${normalized}`;

  const reserved = new Set([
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

  let candidate = reserved.has(base) ? `${base}_1` : base;
  for (let i = 0; i < 8; i++) {
    const exists = await db
      .prepare("SELECT id FROM users WHERE handle = ? LIMIT 1")
      .bind(candidate)
      .first<{ id: string }>();
    if (!exists) return candidate;
    const bytes = new Uint8Array(2);
    crypto.getRandomValues(bytes);
    const suffix = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    candidate = `${base.slice(0, 18)}_${suffix}`;
  }

  const rand = new Uint8Array(4);
  crypto.getRandomValues(rand);
  return `u_${Array.from(rand)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;
}

export async function getUserInteractions(
  db: D1Database,
  userId: string,
): Promise<{ likedIds: number[]; bookmarkedIds: number[] }> {
  const res = await db
    .prepare("SELECT work_id, kind FROM user_interactions WHERE user_id = ?")
    .bind(userId)
    .all<{ work_id: number; kind: "like" | "bookmark" }>();

  const likedIds: number[] = [];
  const bookmarkedIds: number[] = [];
  for (const row of res.results || []) {
    if (row.kind === "like") likedIds.push(Number(row.work_id));
    else if (row.kind === "bookmark") bookmarkedIds.push(Number(row.work_id));
  }
  return { likedIds, bookmarkedIds };
}

export async function mergeLocalInteractions(
  db: D1Database,
  userId: string,
  likedIds?: number[],
  bookmarkedIds?: number[],
): Promise<void> {
  const now = new Date().toISOString();
  const safeLikes = (likedIds ?? []).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
  const safeBookmarks = (bookmarkedIds ?? [])
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 100);

  for (const wid of safeLikes) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO user_interactions (user_id, work_id, kind, created_at) VALUES (?, ?, 'like', ?)",
      )
      .bind(userId, wid, now)
      .run();
  }
  for (const wid of safeBookmarks) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO user_interactions (user_id, work_id, kind, created_at) VALUES (?, ?, 'bookmark', ?)",
      )
      .bind(userId, wid, now)
      .run();
  }
}
