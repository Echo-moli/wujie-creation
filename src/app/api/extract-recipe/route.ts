import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractRecipeWithAI } from "@/lib/recipe-extractor";

const MAX_INPUT_CHARS = 40000;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`extract:${ip}`, { limit: 20, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: `请求过于频繁，请在 ${rate.retryAfterSec} 秒后重试` },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      },
    );
  }

  try {
    const body = (await request.json()) as { rawText?: unknown };
    const rawText = typeof body.rawText === "string" ? body.rawText.trim() : "";

    if (rawText.length < 10) {
      return NextResponse.json(
        { ok: false, error: "请粘贴至少 10 个字符的对话记录或开发提示词" },
        { status: 400 },
      );
    }

    if (rawText.length > MAX_INPUT_CHARS) {
      return NextResponse.json(
        { ok: false, error: `输入内容过长，请控制在 ${MAX_INPUT_CHARS} 字符以内` },
        { status: 413 },
      );
    }

    const result = await extractRecipeWithAI(rawText);
    return NextResponse.json({
      ok: true,
      mode: result.mode,
      recipe: result.recipe,
      warning: result.warning,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体格式不正确，请发送合法 JSON" },
      { status: 400 },
    );
  }
}