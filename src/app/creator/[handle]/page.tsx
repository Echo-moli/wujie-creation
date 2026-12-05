import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bookmark, ChevronLeft, Heart, Layers, Sparkles } from "lucide-react";
import { workRepository } from "@/lib/repository";
import { formatCount, TYPE_LABEL } from "@/lib/utils";

type PageProps = {
  params: Promise<{ handle: string }>;
};

export function generateStaticParams() {
  return workRepository.listCreators().map((c) => ({
    handle: c.handle.replace(/^@/, ""),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  const creator = workRepository.getCreatorByHandle(decodeURIComponent(handle));
  if (!creator) return { title: "创作者未找到 — 无界造物 WUJIE" };
  return {
    title: `${creator.displayName} (${creator.handle}) — 无界造物 WUJIE 创作者主页`,
    description: `查看 ${creator.displayName} 发布的 ${creator.works.length} 个 Vibe Coding 作品与 Prompt 实战配方。`,
  };
}

export default async function CreatorPage({ params }: PageProps) {
  const { handle } = await params;
  const creator = workRepository.getCreatorByHandle(decodeURIComponent(handle));
  if (!creator) notFound();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold hover:border-[var(--accent)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
            返回发现广场
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            发布我的配方
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)]/15 text-xl font-black text-[var(--accent)]">
                {creator.displayName.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight">{creator.displayName}</h1>
                <p className="text-xs text-[var(--dim)]">{creator.handle}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {creator.topTools.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-center">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
                <div className="flex items-center justify-center gap-1 text-base font-black">
                  <Layers className="h-4 w-4 text-[var(--accent)]" />
                  {creator.works.length}
                </div>
                <div className="text-[11px] text-[var(--dim)]">公开配方</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
                <div className="flex items-center justify-center gap-1 text-base font-black text-[var(--coral)]">
                  <Heart className="h-4 w-4" />
                  {formatCount(creator.totalLikes)}
                </div>
                <div className="text-[11px] text-[var(--dim)]">获赞总数</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
                <div className="flex items-center justify-center gap-1 text-base font-black text-[var(--accent)]">
                  <Bookmark className="h-4 w-4" />
                  {formatCount(creator.totalBookmarks)}
                </div>
                <div className="text-[11px] text-[var(--dim)]">被收藏</div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {creator.works.map((work) => (
            <Link
              key={work.slug}
              href={`/work/${work.slug}`}
              className="group flex flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 font-bold text-[var(--accent)]">
                    {TYPE_LABEL[work.type]}
                  </span>
                  <span className="text-[var(--dim)]">
                    {work.duration} · {work.turns} 轮
                  </span>
                </div>
                <h2 className="mt-3 text-base font-black group-hover:text-[var(--accent)]">
                  {work.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                  {work.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/70 pt-3 text-xs text-[var(--dim)]">
                <span>{work.tools.join(" · ")}</span>
                <span>{work.promptSteps.length} 步配方 →</span>
              </div>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}