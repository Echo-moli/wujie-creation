import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PublicUserProfile, UserProfile } from "@/types/user";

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
  website: string;
  github_handle: string;
  favorite_agent: string;
  favorite_model: string;
  created_at: string;
  updated_at: string;
}

export function mapUserRow(row: DbUserRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    handle: row.handle,
    displayName: row.display_name,
    bio: row.bio || "",
    avatarColor: row.avatar_color || "#4F46E5",
    website: row.website || "",
    githubHandle: row.github_handle || "",
    favoriteAgent: row.favorite_agent || "",
    favoriteModel: row.favorite_model || "",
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
    website: row.website || "",
    githubHandle: row.github_handle || "",
    favoriteAgent: row.favorite_agent || "",
    favoriteModel: row.favorite_model || "",
    createdAt: row.created_at,
  };
}

export async function getDb(): Promise<D1Database | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as Record<string, unknown> | undefined;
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
