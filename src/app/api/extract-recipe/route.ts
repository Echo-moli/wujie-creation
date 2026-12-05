import { NextResponse } from "next/server";
import { extractRecipeWithAI } from "@/lib/recipe-extractor";

const MAX_INPUT_CHARS = 40000;

export async function POST(request: Request) {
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