import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bot, Calendar, Cpu, Globe, Sparkles } from "lucide-react";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { getDb, getUserByHandle, toPublicProfile } from "@/lib/db";
import { workRepository } from "@/lib/repository";
import { TYPE_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ handle: string }>;
};

async function loadPublicUser(rawHandle: string) {
  const clean = decodeURIComponent(rawHandle).trim().replace(/^@/, "").toLowerCase();
  const db = await getDb();
  const dbRow = db ? await getUserByHandle(db, clean) : null;
  const repoCreator = workRepository.getCreatorByHandle(clean);

  if (!dbRow && !repoCreator) return null;

  const publicProfile = dbRow ? toPublicProfile(dbRow) : null;
  return {
    handle: publicProfile?.handle ?? clean,
    displayName: publicProfile?.displayName ?? repoCreator?.displayName ?? clean,
    bio: publicProfile?.bio ?? "",
    avatarColor: publicProfile?.avatarColor ?? "#4F46E5",
    avatarUrl: publicProfile?.avatarUrl ?? "",
    website: publicProfile?.website ?? "",
    githubHandle: publicProfile?.githubHandle ?? "",
    favoriteAgent: publicProfile?.favoriteAgent ?? repoCreator?.topTools[0] ?? "",
    favoriteModel: publicProfile?.favoriteModel ?? "",
    createdAt: publicProfile?.createdAt ?? "",
    works: repoCreator?.works ?? [],
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  const data = await loadPublicUser(handle);
  if (!data) return { title: "用户不存在" };
  return {
    title: `${data.displayName} (@${data.handle})`,
    description:
      data.bio ||
      `${data.displayName} 在无界造物 WUJIE 的创作者公开主页，浏览 TA 分享的可运行 AI 作品与提示词配方。`,
  };
}

export default async function PublicUserPage({ params }: PageProps) {
  const { handle } = await params;
  const profile = await loadPublicUser(handle);
  if (!profile) notFound();

  const initial = (profile.displayName || profile.handle).slice(0, 1).toUpperCase();
  const joinedLabel = profile.createdAt ? profile.createdAt.slice(0, 10) : "";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="创作者公开名片" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-16">
        <section className="shadow-card overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div
            className="h-24 w-full"
            style={{
              background: `linear-gradient(120deg, ${profile.avatarColor}28, rgba(6,182,212,0.16), transparent)`,
            }}
          />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                {profile.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="h-20 w-20 shrink-0 rounded-2xl border-4 border-[var(--surface)] object-cover shadow-md"
                  />
                ) : (
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-[var(--surface)] text-2xl font-extrabold text-white shadow-md"
                    style={{ backgroundColor: profile.avatarColor }}
                  >
                    {initial}
                  </div>
                )}
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)]">
                      {profile.displayName}
                    </h1>
                    <span className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-mono text-xs text-[var(--dim)]">
                      @{profile.handle}
                    </span>
                  </div>
                  {joinedLabel ? (
                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--dim)]">
                      <Calendar className="h-3 w-3" />
                      加入于 {joinedLabel}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {profile.bio ? (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {profile.bio}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              {profile.favoriteAgent ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 font-semibold text-[var(--accent-ink)]">
                  <Bot className="h-3.5 w-3.5 opacity-80" />
                  常用工具：{profile.favoriteAgent}
                </span>
              ) : null}
              {profile.favoriteModel ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                  <Cpu className="h-3.5 w-3.5 text-[var(--dim)]" />
                  主力模型：{profile.favoriteModel}
                </span>
              ) : null}
              {profile.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-medium text-[var(--brand)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
              ) : null}
              {profile.githubHandle ? (
                <a
                  href={`https://github.com/${encodeURIComponent(profile.githubHandle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
                >
                  github.com/{profile.githubHandle}
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text)]">
              收录作品（{profile.works.length}）
            </h2>
            <Link
              href="/explore"
              className="text-xs font-medium text-[var(--dim)] hover:text-[var(--text)]"
            >
              浏览全部作品 →
            </Link>
          </div>

          {profile.works.length === 0 ? (
            <div className="shadow-card rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--dim)]">
              这位创作者暂时还没有公开收录的作品，敬请期待。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profile.works.map((work) => (
                <Link
                  key={work.id}
                  href={`/work/${work.slug}`}
                  className="shadow-card hover-shadow-card flex flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-all hover:border-[var(--brand)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-[var(--text)]">
                        {TYPE_LABEL[work.type]}
                      </span>
                      <span className="text-[var(--dim)]">{work.duration}</span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-[var(--text)]">{work.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                      {work.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 border-t border-[var(--border)] pt-3 text-xs font-semibold text-[var(--brand)]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    在线试玩与复现步骤 →
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
