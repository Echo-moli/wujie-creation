import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetailClient } from "@/components/WorkDetailClient";
import { getWorkBySlug, WORKS } from "@/data/works";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return WORKS.map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = getWorkBySlug(slug);
  if (!work) return { title: "作品未找到 — 无界造物 WUJIE" };
  return {
    title: `${work.title} — 无界造物 WUJIE Prompt 实战配方`,
    description: `${work.summary} 使用 ${work.tools.join(" + ")} 制作，耗时 ${work.duration}。`,
  };
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const index = WORKS.findIndex((w) => w.slug === slug);
  if (index === -1) notFound();
  const work = WORKS[index];
  const nextWork = WORKS[(index + 1) % WORKS.length];
  return <WorkDetailClient work={work} nextSlug={nextWork.slug} />;
}