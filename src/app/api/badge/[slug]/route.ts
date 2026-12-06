import { NextResponse } from "next/server";
import { workRepository } from "@/lib/repository";

function escapeXml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function estimateWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) > 255 ? 12.2 : 7.1;
  }
  return Math.ceil(width);
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const work = slug === "site" ? undefined : workRepository.getWorkBySlug(slug);

  const leftText = "无界造物 WUJIE";
  const rightText = work
    ? `在线试玩 · ${work.tools[0] ?? "AI"}`
    : "可运行的 AI 应用广场";

  const leftWidth = Math.max(108, estimateWidth(leftText) + 22);
  const rightWidth = Math.max(118, estimateWidth(rightText) + 24);
  const totalWidth = leftWidth + rightWidth;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="28" role="img" aria-label="${escapeXml(leftText)}: ${escapeXml(rightText)}">
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <clipPath id="r">
      <rect width="${totalWidth}" height="28" rx="6" fill="#fff"/>
    </clipPath>
  </defs>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="28" fill="#0F172A"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="28" fill="url(#accent)"/>
  </g>
  <g fill="#F8FAFC" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="600">
    <text x="${leftWidth / 2}" y="18">${escapeXml(leftText)}</text>
    <text x="${leftWidth + rightWidth / 2}" y="18">${escapeXml(rightText)}</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
