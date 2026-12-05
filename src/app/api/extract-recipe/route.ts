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
      { ok: false, error: `操作太快啦，请等 ${rate.retryAfterSec} 秒后再试` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    );
  }

  try {
    const body = (await request.json()) as { rawText?: unknown };
    const rawText = typeof body.rawText === "string" ? body.rawText.trim() : "";

    if (rawText.length < 10) {
      return NextResponse.json(
        { ok: false, error: "请至少粘贴 10 个字的聊天记录或提示词" },
        { status: 400 },
      );
    }

    if (rawText.length > MAX_INPUT_CHARS) {
      return NextResponse.json(
        { ok: false, error: `内容太长啦，请控制在 ${MAX_INPUT_CHARS} 字以内` },
        { status: 413 },
      );
    }

    const result = await extractRecipeWithAI(rawText);
    return NextResponse.json({
      ok: true,
      mode: result.mode,
      recipe: result.recipe,
      warning: result.warning,
      redactedCount: result.redactedCount,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求格式不对，请刷新页面后重试" },
      { status: 400 },
    );
  }
}