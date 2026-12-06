import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetailClient } from "@/components/WorkDetailClient";
import { workRepository } from "@/lib/repository";

const SITE_URL = "https://wujie.coolmoli.online";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return workRepository.listWorks().map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = workRepository.getWorkBySlug(slug);
  if (!work) return { title: "作品不存在" };
  const title = `${work.title}（${work.tools[0] ?? "AI"} + ${work.model} 提示词配方）`;
  const description = `${work.summary} 使用 ${work.tools.join(" + ")} 搭配 ${work.model} 制作，耗时 ${work.duration}，支持在线试玩与改词复现。`;
  const url = `${SITE_URL}/work/${work.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images: work.coverUrl ? [{ url: work.coverUrl, alt: work.title }] : [{ url: "/icon.png" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: work.title,
    description: work.summary,
    applicationCategory: "WebApplication",
    operatingSystem: "Any",
    url: `${SITE_URL}/work/${work.slug}`,
    author: {
      "@type": "Person",
      name: work.author,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "CNY",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WorkDetailClient work={work} nextSlug={nextWork?.slug} />
    </>
  );
}
