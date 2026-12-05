import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import { workRepository } from "@/lib/repository";
import { TYPE_LABEL } from "@/lib/utils";

type PageProps = {
  params: Promise<{ handle: string }>;
};

export function generateStaticParams() {
  return workRepository
    .listCreators()
    .map((c) => ({ handle: c.handle.replace(/^@/, "") }));
}

export default async function CreatorPage({ params }: PageProps) {
  const { handle } = await params;
  const creator = workRepository.getCreatorByHandle(decodeURIComponent(handle));
  if (!creator) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="创作者主页" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-16">
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
                {creator.displayName}
              </h1>
              <p className="mt-1 text-xs text-[var(--dim)]">{creator.handle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {creator.topTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-md bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)]"
                >
                  常用：{tool}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {creator.works.map((work) => (
            <Link
              key={work.id}
              href={`/work/${work.slug}`}
              className="flex flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-card transition-all hover:border-[var(--brand)] hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-semibold text-[var(--text)]">
                    {TYPE_LABEL[work.type]}
                  </span>
                  <span className="text-[var(--dim)]">{work.duration}</span>
                </div>
                <h2 className="mt-2.5 text-base font-bold text-[var(--text)]">{work.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                  {work.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 border-t border-[var(--border)] pt-3 text-xs font-semibold text-[var(--text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
                去体验并抄作业 →
              </div>
            </Link>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
