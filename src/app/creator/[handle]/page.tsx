import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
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
    <main className="mx-auto max-w-5xl px-4 py-8 text-[var(--text)]">
      <Link
        href="/"
        className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
        返回发现广场
      </Link>

      <section className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black">{creator.displayName}</h1>
            <p className="mt-1 text-xs text-[var(--dim)]">{creator.handle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {creator.topTools.map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-bold text-[var(--accent)]"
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
            className="flex flex-col justify-between rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 font-bold text-[var(--accent)]">
                  {TYPE_LABEL[work.type]}
                </span>
                <span className="text-[var(--dim)]">{work.duration}</span>
              </div>
              <h2 className="mt-2.5 text-base font-extrabold">{work.title}</h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
                {work.summary}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              去体验并抄作业 →
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}