import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  if (!work) return { title: "作品不存在 — 无界造物 WUJIE" };
  return {
    title: `${work.title} — 无界造物 WUJIE 复现步骤`,
    description: `${work.summary} 使用 ${work.tools.join(" + ")} 制作，耗时 ${work.duration}。`,
  };
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const works = workRepository.listWorks();
  const index = works.findIndex((w) => w.slug === slug);

  if (index === -1) {
    notFound();
  }

  const work = works[index];
  const nextWork = works.length > 1 ? works[(index + 1) % works.length] : undefined;
  return <WorkDetailClient work={work} nextSlug={nextWork?.slug} />;
}