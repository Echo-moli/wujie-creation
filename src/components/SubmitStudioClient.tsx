"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { buildGitHubSubmissionUrl, resolveUniqueDraftSlug, saveLocalDraft } from "@/lib/repository";
import {
  VALID_SCENES,
  VALID_TOOLS,
  VALID_TYPES,
  validateWorkSubmission,
} from "@/lib/validation";
import { TYPE_LABEL } from "@/lib/utils";
import type {
  ExtractedRecipe,
  PromptStep,
  SceneCategory,
  ToolName,
  WorkItem,
  WorkType,
} from "@/types/work";

const SAMPLE_CHAT_LOG = `User: 帮我用 Cursor + Next.js + Tailwind 做一个名为「灵感闪念卡片墙」的极简 Web 工具，支持暗夜舞台风格，输入一句话自动按标签归类并保存到 localStorage。
Assistant: 好的，我先搭建基础布局和 localStorage 持久化状态...
User: 把卡片墙改造成瀑布流，加入「今日导出 Markdown」和一键复制功能，配色改成 #101013 背景和 #b8f135 强调色。
Assistant: 已完成瀑布流布局与 Markdown 导出按钮。
User: 修复中文输入法按回车就误提交的问题，需要监听 compositionstart / compositionend。

\`\`\`rules
# .cursorrules
- Use strict TypeScript and React 19 functional components.
- Guard Enter key submission during IME composition (e.nativeEvent.isComposing).
\`\`\``;

export function SubmitStudioClient() {
  const router = useRouter();
  const [rawChat, setRawChat] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractMeta, setExtractMeta] = useState<{ mode: string; warning?: string } | null>(null);
  const [extractError, setExtractError] = useState("");

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [type, setType] = useState<WorkType>("web");
  const [scene, setScene] = useState<SceneCategory>("效率工具");
  const [tools, setTools] = useState<ToolName[]>(["Cursor"]);
  const [model, setModel] = useState("Claude 3.7 Sonnet");
  const [duration, setDuration] = useState("30 分钟");
  const [author, setAuthor] = useState("");
  const [authorHandle, setAuthorHandle] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [wxCommand, setWxCommand] = useState("");
  const [iosUrl, setIosUrl] = useState("");
  const [isTestFlight, setIsTestFlight] = useState(false);
  const [androidUrl, setAndroidUrl] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [ruleFilename, setRuleFilename] = useState(".cursorrules");
  const [ruleContent, setRuleContent] = useState("");
  const [steps, setSteps] = useState<PromptStep[]>([
    { step: 1, stage: "Step 1 · 冷启动架构", title: "搭出核心骨架", prompt: "" },
  ]);

  const [errors, setErrors] = useState<string[]>([]);
  const [publishedWork, setPublishedWork] = useState<WorkItem | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  function toggleTool(t: ToolName) {
    setTools((prev) =>
      prev.includes(t) ? (prev.length > 1 ? prev.filter((x) => x !== t) : prev) : [...prev, t],
    );
  }

  async function handleExtract() {
    setExtractError("");
    setExtractMeta(null);
    if (rawChat.trim().length < 10) {
      setExtractError("请先粘贴至少 10 个字符的聊天记录，或点击「填入示例对话」体验。");
      return;
    }

    setExtracting(true);
    try {
      const resp = await fetch("/api/extract-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: rawChat }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        mode?: string;
        warning?: string;
        recipe?: ExtractedRecipe;
      };

      if (!resp.ok || !data.ok || !data.recipe) {
        setExtractError(data.error || "提炼失败，请检查输入内容后重试。");
        return;
      }

      const r = data.recipe;
      setTitle(r.title);
      setSummary(r.summary);
      setType(r.type);
      setScene(r.scene);
      setTools(r.tools);
      setModel(r.model);
      setDuration(r.duration);
      setHighlightsText(r.highlights.join("\n"));
      setSteps(r.promptSteps);
      if (r.ruleFiles.length > 0) {
        setRuleFilename(r.ruleFiles[0].filename);
        setRuleContent(r.ruleFiles[0].content);
      }
      setExtractMeta({
        mode:
          data.mode === "gemini"
            ? "Gemini 2.5 Flash"
            : data.mode === "openai"
              ? "OpenAI GPT-4o-mini"
              : "本地启发式引擎（零 Key 模式）",
        warning: data.warning,
      });
    } catch {
      setExtractError("网络请求异常，请稍后重试。");
    } finally {
      setExtracting(false);
    }
  }

  function buildValidatedWork(): WorkItem | null {
    setErrors([]);
    const result = validateWorkSubmission({
      title,
      summary,
      type,
      scene,
      tools,
      model,
      duration,
      author,
      authorHandle,
      links: {
        liveUrl: liveUrl || undefined,
        wxCommand: wxCommand || undefined,
        iosUrl: iosUrl || undefined,
        isTestFlight,
        androidUrl: androidUrl || undefined,
        storeUrl: storeUrl || undefined,
        sourceUrl: sourceUrl || undefined,
      },
      highlights: highlightsText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      promptSteps: steps,
      ruleFiles: ruleContent.trim()
        ? [{ filename: ruleFilename || ".cursorrules", label: ruleFilename || ".cursorrules", content: ruleContent }]
        : [],
    });

    if (!result.ok) {
      setErrors(result.errors);
      return null;
    }
    return result.data;
  }

  function handleSaveLocalAndPreview() {
    const work = buildValidatedWork();
    if (!work) return;
    const uniqueWork = { ...work, slug: resolveUniqueDraftSlug(work.slug) };
    saveLocalDraft(uniqueWork);
    setPublishedWork(uniqueWork);
  }

  async function handleCopyJson() {
    const work = publishedWork || buildValidatedWork();
    if (!work) return;
    const clean = { ...work, isLocalDraft: undefined };
    try {
      await navigator.clipboard.writeText(JSON.stringify(clean, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {}
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold hover:border-[var(--accent)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              返回广场
            </Link>
            <div>
              <h1 className="text-sm font-black sm:text-base">投稿工坊 · AI 提炼配方</h1>
              <p className="hidden text-[11px] text-[var(--dim)] sm:block">
                粘贴杂乱聊天记录 → 自动拆解分步 Prompt 与 {"{{变量}}"} → 立即预览或提交入库
              </p>
            </div>
          </div>

          <Link
            href="/collections"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--dim)] hover:text-[var(--text)]"
          >
            我的收藏与草稿
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <section className="rounded-[var(--radius)] border border-[var(--accent)]/35 bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-sm font-black">Step A · AI 原始对话一键提炼菜谱</h2>
            </div>
            <button
              type="button"
              onClick={() => setRawChat(SAMPLE_CHAT_LOG)}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold text-[var(--accent)] hover:border-[var(--accent)]"
            >
              填入示例对话
            </button>
          </div>

          <textarea
            value={rawChat}
            onChange={(e) => setRawChat(e.target.value)}
            rows={6}
            placeholder="把你在 Cursor / Claude Code / Lovable / ChatGPT 的原始开发对话直接粘贴在这里…"
            className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--dim)]">
              {extractMeta ? (
                <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  已由「{extractMeta.mode}」完成提炼，请在下方微调并补充体验链接。
                </span>
              ) : (
                "支持配置 GEMINI_API_KEY / OPENAI_API_KEY，未配置时自动使用本地启发式引擎。"
              )}
              {extractMeta?.warning ? (
                <p className="mt-1 text-[11px] text-amber-300">{extractMeta.warning}</p>
              ) : null}
            </div>

            <button
              type="button"
              disabled={extracting}
              onClick={handleExtract}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)] disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {extracting ? "正在提炼配方…" : "AI 一键提炼"}
            </button>
          </div>

          {extractError ? (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--coral)]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {extractError}
            </p>
          ) : null}
        </section>

        <section className="space-y-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-black">Step B · 结构化作品与配方信息</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-[var(--dim)]">作品标题 *</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：像素番茄钟 Pixel Focus"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-bold text-[var(--dim)]">作者昵称 / Handle</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="昵称（如：林墨）"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  value={authorHandle}
                  onChange={(e) => setAuthorHandle(e.target.value)}
                  placeholder="@handle"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--dim)]">一句话简介 *</span>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
              placeholder="10~240 字，说清解决什么痛点与最大亮点"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-[var(--dim)]">作品形态 *</span>
              <div className="flex flex-wrap gap-1.5">
                {VALID_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={
                      type === t
                        ? { background: "var(--accent)", color: "var(--accent-ink)" }
                        : { background: "var(--bg)", color: "var(--dim)" }
                    }
                  >
                    {TYPE_LABEL[t]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-[var(--dim)]">应用场景 *</span>
              <select
                value={scene}
                onChange={(e) => setScene(e.target.value as SceneCategory)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
              >
                {VALID_SCENES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-[var(--dim)]">模型</span>
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[var(--dim)]">耗时</span>
                <input
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <span className="font-bold text-[var(--dim)]">使用的工具栈 *（可多选）</span>
            <div className="flex flex-wrap gap-1.5">
              {VALID_TOOLS.map((t) => {
                const active = tools.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTool(t)}
                    className="rounded-full border px-3 py-1 text-xs font-bold"
                    style={
                      active
                        ? { borderColor: "var(--accent)", background: "rgba(184,241,53,0.12)", color: "var(--accent)" }
                        : { borderColor: "var(--border)", background: "var(--bg)", color: "var(--dim)" }
                    }
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 sm:grid-cols-2">
            {(type === "web" || type === "app" || type === "extension") && (
              <label className="space-y-1 text-xs">
                <span className="font-bold text-[var(--dim)]">
                  在线体验链接（https://）{type === "web" ? " *" : ""}
                </span>
                <input
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://your-demo.vercel.app"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            )}

            {type === "miniprogram" && (
              <label className="space-y-1 text-xs">
                <span className="font-bold text-[var(--dim)]">微信小程序口令 *</span>
                <input
                  value={wxCommand}
                  onChange={(e) => setWxCommand(e.target.value)}
                  placeholder="#小程序://作品名/abc123"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            )}

            {type === "app" && (
              <>
                <label className="space-y-1 text-xs">
                  <span className="font-bold text-[var(--dim)]">iOS / TestFlight 链接</span>
                  <input
                    value={iosUrl}
                    onChange={(e) => setIosUrl(e.target.value)}
                    placeholder="https://testflight.apple.com/join/..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-bold text-[var(--dim)]">Android / APK 链接</span>
                  <input
                    value={androidUrl}
                    onChange={(e) => setAndroidUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-[var(--dim)]">
                  <input
                    type="checkbox"
                    checked={isTestFlight}
                    onChange={(e) => setIsTestFlight(e.target.checked)}
                  />
                  iOS 链接为 TestFlight（将自动纳入过期巡检）
                </label>
              </>
            )}

            {type === "extension" && (
              <label className="space-y-1 text-xs">
                <span className="font-bold text-[var(--dim)]">Chrome / Edge 商店链接</span>
                <input
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value)}
                  placeholder="https://chromewebstore.google.com/..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            )}

            <label className="space-y-1 text-xs">
              <span className="font-bold text-[var(--dim)]">源码仓库链接（可选）</span>
              <input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">分步 Prompt 菜谱 *（支持 {"{{变量}}"} 模板）</span>
              <button
                type="button"
                onClick={() =>
                  setSteps((prev) => [
                    ...prev,
                    {
                      step: prev.length + 1,
                      stage: `Step ${prev.length + 1} · 进阶迭代`,
                      title: `第 ${prev.length + 1} 步优化`,
                      prompt: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-bold hover:border-[var(--accent)]"
              >
                <Plus className="h-3.5 w-3.5" />
                新增步骤
              </button>
            </div>

            {steps.map((s, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={s.stage}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, stage: e.target.value } : item)),
                      )
                    }
                    className="w-44 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]"
                  />
                  <input
                    value={s.title}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)),
                      )
                    }
                    placeholder="步骤标题"
                    className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold"
                  />
                  {steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="删除步骤"
                      className="rounded-lg p-1.5 text-[var(--dim)] hover:text-[var(--coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <textarea
                  value={s.prompt}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, prompt: e.target.value } : item)),
                    )
                  }
                  rows={3}
                  placeholder="输入该阶段的 Prompt，可用 {{主题名}} 标记可替换变量…"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed focus:border-[var(--accent)] focus:outline-none"
                />

                <input
                  value={s.tip || ""}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, tip: e.target.value } : item)),
                    )
                  }
                  placeholder="避坑提示（可选）"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--dim)]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-[var(--dim)]">核心亮点（每行一条）</span>
              <textarea
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                rows={3}
                placeholder="零后端依赖&#10;支持本地缓存"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--dim)]">全局规则文件（可选）</span>
                <input
                  value={ruleFilename}
                  onChange={(e) => setRuleFilename(e.target.value)}
                  className="w-32 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px]"
                />
              </div>
              <textarea
                value={ruleContent}
                onChange={(e) => setRuleContent(e.target.value)}
                rows={3}
                placeholder="# .cursorrules / CLAUDE.md 内容…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {errors.length > 0 && (
            <div className="rounded-xl border border-[var(--coral)]/40 bg-[var(--coral)]/10 p-3.5 text-xs text-[var(--coral)]">
              <p className="font-bold">请先修正以下问题：</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSaveLocalAndPreview}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-ink)]"
            >
              <Rocket className="h-4 w-4" />
              保存到本地广场并生成预览
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-bold hover:border-[var(--accent)]"
            >
              {copiedJson ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedJson ? "已复制配方 JSON" : "复制结构化 JSON"}
            </button>
          </div>

          {publishedWork && (
            <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4 text-xs">
              <p className="font-black text-[var(--accent)]">
                ✅ 「{publishedWork.title}」已保存到本地发现广场！
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/work/${publishedWork.slug}`)}
                  className="rounded-full bg-[var(--accent)] px-4 py-1.5 font-extrabold text-[var(--accent-ink)]"
                >
                  立即打开详情页体验 →
                </button>
                <a
                  href={buildGitHubSubmissionUrl(publishedWork)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 font-bold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  提交到 GitHub 审核入库
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}