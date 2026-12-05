import type { Metadata } from "next";
import { LocalDraftWorkResolver } from "@/components/LocalDraftWorkResolver";
import { WorkDetailClient } from "@/components/WorkDetailClient";
import { workRepository } from "@/lib/repository";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return workRepository.listWorks().map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = workRepository.getWorkBySlug(slug);
  if (!work) return { title: "作品预览 — 无界造物 WUJIE" };
  return {
    title: `${work.title} — 无界造物 WUJIE Prompt 实战配方`,
    description: `${work.summary} 使用 ${work.tools.join(" + ")} 制作，耗时 ${work.duration}。`,
  };
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const works = workRepository.listWorks();
  const index = works.findIndex((w) => w.slug === slug);

  if (index === -1) {
    return (
      <LocalDraftWorkResolver
        slug={slug}
        fallbackNextSlug={works[0]?.slug ?? "pixel-pomodoro-forest"}
      />
    );
  }

  const work = works[index];
  const nextWork = works[(index + 1) % works.length];
  return <WorkDetailClient work={work} nextSlug={nextWork.slug} />;
}