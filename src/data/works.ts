import type { WorkItem } from "@/types/work";

/**
 * 真实收录作品列表（先审后发，拒绝虚构作品与虚假数据）。
 * 准备好首批真实自制或已获原作者授权的作品后，按 WorkItem 结构追加到此数组。
 * 后续接入国内云数据库后，将由数据库仓储接管。
 */
export const WORKS: WorkItem[] = [];

export function getWorkBySlug(slug: string): WorkItem | undefined {
  return WORKS.find((w) => w.slug === slug);
}