"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";
import {
  AGENT_GROUPS,
  MODEL_GROUPS,
  SCENE_OPTIONS,
  WORK_TYPE_OPTIONS,
} from "@/data/catalog";
import {
  buildGitHubSubmissionUrl,
  formatRecipeAsMarkdown,
  saveLocalDraft,
} from "@/lib/repository";
import { validateWorkSubmission } from "@/lib/validation";
import type {
  ExtractedRecipe,
  PromptStep,
  SceneCategory,
  ToolName,
  WorkItem,
  WorkType,
} from "@/types/work";

const SAMPLE_CHAT = `我：帮我用 Trae + DeepSeek-V4-Pro 做一个「极简倒数日」网页，浅色白底卡片风格，可以添加「考研倒计时」「发工资倒计时」等卡片，数据保存在浏览器里。
AI：好的，我先搭建页面结构和倒计时计算逻辑……
我：再帮我加一个点击卡片切换标签配色的功能，手机打开也要排版好看。`;

const INPUT_CLASS =
  "mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:focus:ring-[#38BDF8]/20";

export function SubmitStudioClient() {
  const [rawChat, setRawChat] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractNotice, setExtractNotice] = useState<string | null>(null);
  const [redactedCount, setRedactedCount] = useState(0);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [type, setType] = useState<WorkType>("web");
  const [scene, setScene] = useState<SceneCategory>("效率工具");
  const [tools, setTools] = useState<ToolName[]>(["Trae"]);
  const [model, setModel] = useState("DeepSeek-V4-Pro");
  const [duration, setDuration] = useState("30 分钟");
  const [author, setAuthor] = useState("");

  const [liveUrl, setLiveUrl] = useState("");
  const [wxQrUrl, setWxQrUrl] = useState("");
  const [wxCommand, setWxCommand] = useState("");
  const [iosUrl, setIosUrl] = useState("");
  const [isTestFlight, setIsTestFlight] = useState(false);
  const [androidUrl, setAndroidUrl] = useState("");
  const [storeUrl, setStoreUrl] = useState("");

  const [steps, setSteps] = useState<PromptStep[]>([
    {
      step: 1,
      stage: "第 1 步 · 搭出初版",
      title: "把主要界面和功能做出来",
      prompt: "",
      tip: "",
    },
  ]);

  const [errors, setErrors] = useState<string[]>([]);
  const [savedDraft, setSavedDraft] = useState<WorkItem | null>(null);
  const [copiedPkg, setCopiedPkg] = useState(false);

  function toggleTool(t: ToolName) {
    setTools((prev) =>
      prev.includes(t)
        ? prev.length > 1
          ? prev.filter((x) => x !== t)
          : prev
        : [...prev, t],
    );
  }

  async function handleExtract() {
    setErrors([]);
    setExtractNotice(null);
    setRedactedCount(0);

    if (rawChat.trim().length < 10) {
      setErrors(["请先粘贴至少 10 个字的聊天记录，或点右上角「填入示例」体验"]);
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
        ok: boolean;
        error?: string;
        warning?: string;
        redactedCount?: number;
        recipe?: ExtractedRecipe;
      };

      if (!data.ok || !data.recipe) {
        setErrors([data.error || "整理失败，请稍后重试"]);
        return;
      }

      const r = data.recipe;
      setTitle(r.title);
      setSummary(r.summary);
      setType(r.type);
      setScene(r.scene);
      setTools(r.tools.length > 0 ? r.tools : ["Trae"]);
      setModel(r.model);
      setDuration(r.duration);
      setSteps(r.promptSteps);
      setRedactedCount(data.redactedCount || 0);
      setExtractNotice(
        data.warning || "已自动整理好作品信息与步骤卡片，请核对下方内容并补充体验链接。",
      );
    } catch {
      setErrors(["网络有点波动，请稍后再试一次"]);
    } finally {
      setExtracting(false);
    }
  }

  function updateStep(index: number, patch: Partial<PromptStep>) {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function addStep() {
    setSteps((prev) => [
      ...prev,
      {
        step: prev.length + 1,
        stage: `第 ${prev.length + 1} 步`,
        title: "补充优化步骤",
        prompt: "",
        tip: "",
      },
    ]);
  }

  function removeStep(index: number) {
    setSteps((prev) =>
      prev.length <= 1
        ? prev
        : prev.filter((_, i) => i !== index).map((s, idx) => ({ ...s, step: idx + 1 })),
    );
  }

  function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSavedDraft(null);

    const validated = validateWorkSubmission({
      title,
      summary,
      type,
      scene,
      tools,
      model,
      duration,
      author,
      links: {
        liveUrl,
        wxQrUrl,
        wxCommand,
        iosUrl,
        isTestFlight,
        androidUrl,
        storeUrl,
      },
      highlights: [],
      promptSteps: steps,
    });

    if (!validated.ok) {
      setErrors(validated.errors);
      return;
    }

    const updatedList = saveLocalDraft(validated.data);
    const saved = updatedList[0] ?? validated.data;
    setSavedDraft(saved);
  }

  async function handleCopySubmissionPackage() {
    if (!savedDraft) return;
    const text = formatRecipeAsMarkdown(savedDraft);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPkg(true);
      setTimeout(() => setCopiedPkg(false), 3000);
    } catch {}
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="投稿工坊" activePage="submit" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 pb-20">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            投稿作品
          </h1>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--dim)]">
            先审后发 · 零门槛投稿
          </span>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          把你和 AI 的聊天记录贴进来，系统会自动帮你隐去隐私并整理成清晰的步骤卡片。
        </p>

        {/* Step 1 Card */}
        <section className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                第 1 步
              </span>
              <h2 className="text-base font-bold text-[var(--text)]">
                粘贴和 AI 的聊天记录（可选，但最省事）
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setRawChat(SAMPLE_CHAT)}
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              填入示例试试看
            </button>
          </div>

          <textarea
            value={rawChat}
            onChange={(e) => setRawChat(e.target.value)}
            rows={5}
            placeholder="把你和 Trae / Cursor / 通义灵码 / 豆包 等工具的聊天记录整段粘贴到这里…"
            className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:focus:ring-[#38BDF8]/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--dim)]">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden />
              整理前会自动清除手机号、邮箱和密钥，服务器不保存原始聊天记录
            </span>

            <button
              type="button"
              onClick={handleExtract}
              disabled={extracting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {extracting ? "正在帮你整理…" : "AI 一键整理成步骤"}
            </button>
          </div>

          {redactedCount > 0 ? (
            <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              🛡️ 已自动帮你脱敏 {redactedCount} 处疑似隐私信息（密钥 / 手机号 / 邮箱 / 内网地址）。
            </p>
          ) : null}

          {extractNotice ? (
            <p className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-2 text-xs text-[var(--text-secondary)]">
              {extractNotice}
            </p>
          ) : null}
        </section>

        <form onSubmit={handleSaveDraft} className="mt-5 space-y-5">
          {/* Step 2 Card */}
          <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                第 2 步
              </span>
              <h2 className="text-base font-bold text-[var(--text)]">
                填写作品基本信息、Agent 与具体模型
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">作品名称 *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：极简倒数日"
                  className={INPUT_CLASS}
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">你的昵称 *</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="例如：小明"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">一句话介绍（至少 10 个字）*</span>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={2}
                placeholder="告诉大家这个作品是干嘛的、有什么好玩的地方…"
                className={INPUT_CLASS}
              />
            </label>

            {/* Cloudflare-style segmented work type picker */}
            <div className="mt-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">作品形态</span>
              <div className="mt-1.5 inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-1">
                {WORK_TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setType(opt.key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      type === opt.key
                        ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                        : "text-[var(--dim)] hover:text-[var(--text)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">作品场景</span>
                <select
                  value={scene}
                  onChange={(e) => setScene(e.target.value as SceneCategory)}
                  className={INPUT_CLASS}
                >
                  {SCENE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">大约花了多久</span>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="例如：30 分钟"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            {/* Agent grouped selector */}
            <div className="mt-5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">使用的 Agent（可多选）</span>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AGENT_GROUPS.map((grp) => (
                  <div
                    key={grp.group}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                  >
                    <div className="text-xs font-bold text-[var(--text)]">{grp.group}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {grp.items.map((item) => {
                        const active = tools.includes(item.name);
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => toggleTool(item.name)}
                            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:border-[var(--brand)] hover:text-[var(--text)]"
                            }`}
                          >
                            {item.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Specific Model selector + custom input */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  选择具体模型（2026 最新国模 + 海外）
                </span>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {MODEL_GROUPS.map((grp) => (
                    <optgroup key={grp.vendor} label={grp.vendor}>
                      {grp.items.map((m) => (
                        <option key={m.name} value={m.name}>
                          {m.name} — {m.hint}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">或手动输入最新具体型号</span>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="例如：DeepSeek-V4-Pro / Step 5 / MiniMax M4"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            {/* Experience entry link */}
            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="text-xs font-bold text-[var(--text)]">大家怎么体验你的作品？</div>

              {type === "web" ? (
                <label className="mt-3 block">
                  <span className="text-xs text-[var(--dim)]">在线访问网址（以 https:// 开头）*</span>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className={INPUT_CLASS}
                  />
                </label>
              ) : null}

              {type === "miniprogram" ? (
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">官方小程序码图片链接（推荐）</span>
                    <input
                      type="url"
                      value={wxQrUrl}
                      onChange={(e) => setWxQrUrl(e.target.value)}
                      placeholder="https://.../miniprogram-qr.png"
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">
                      微信口令（从小程序右上角「复制链接」获取）
                    </span>
                    <input
                      type="text"
                      value={wxCommand}
                      onChange={(e) => setWxCommand(e.target.value)}
                      placeholder="#小程序://你的小程序/xxxxxx"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              ) : null}

              {type === "app" ? (
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">网页试玩版链接（选填）</span>
                    <input
                      type="url"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className={INPUT_CLASS}
                    />
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs text-[var(--dim)]">
                        苹果端链接（App Store / TestFlight）
                      </span>
                      <input
                        type="url"
                        value={iosUrl}
                        onChange={(e) => setIosUrl(e.target.value)}
                        placeholder="https://..."
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[var(--dim)]">安卓端下载链接</span>
                      <input
                        type="url"
                        value={androidUrl}
                        onChange={(e) => setAndroidUrl(e.target.value)}
                        placeholder="https://..."
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--dim)]">
                    <input
                      type="checkbox"
                      checked={isTestFlight}
                      onChange={(e) => setIsTestFlight(e.target.checked)}
                      className="rounded border-[var(--border-strong)] accent-zinc-900"
                    />
                    苹果链接是 TestFlight 公测链
                  </label>
                </div>
              ) : null}

              {type === "extension" || type === "desktop" ? (
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">商店或下载页面地址 *</span>
                    <input
                      type="url"
                      value={storeUrl}
                      onChange={(e) => setStoreUrl(e.target.value)}
                      placeholder="https://..."
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">在线演示页面链接（选填）</span>
                    <input
                      type="url"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              ) : null}
            </div>
          </section>

          {/* Step 3 Card */}
          <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                  第 3 步
                </span>
                <h2 className="text-base font-bold text-[var(--text)]">核对给别人抄作业的步骤</h2>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              >
                <Plus className="h-3.5 w-3.5" />
                加一步
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--dim)]">
              小技巧：把关键词用双花括号括起来，比如{" "}
              <code className="rounded bg-[var(--surface-alt)] px-1.5 py-0.5 font-mono text-[var(--text)]">
                {"{{倒数日}}"}
              </code>
              ，别人浏览时就能直接改成自己的主题。
            </p>

            <div className="mt-4 space-y-3">
              {steps.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="shrink-0 rounded bg-[var(--surface)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--dim)] border border-[var(--border)]">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={s.title}
                      onChange={(e) => updateStep(idx, { title: e.target.value })}
                      placeholder={`第 ${idx + 1} 步标题`}
                      className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] focus:border-[var(--brand)] focus:outline-none"
                    />
                    {steps.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label="删除这一步"
                        className="rounded-md p-1.5 text-[var(--dim)] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                  <textarea
                    value={s.prompt}
                    onChange={(e) => updateStep(idx, { prompt: e.target.value })}
                    rows={3}
                    placeholder="写下你发给 AI 的核心提示词…"
                    className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs leading-relaxed text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={s.tip ?? ""}
                    onChange={(e) => updateStep(idx, { tip: e.target.value })}
                    placeholder="避坑小贴士（选填）"
                    className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--dim)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </section>

          {errors.length > 0 ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300">
              <p className="font-bold">还有这几项需要补充：</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-card">
            <p className="text-xs text-[var(--dim)]">
              提交即表示确认作品为本人原创或已获授权，并同意按{" "}
              <Link href="/terms" className="text-[var(--text)] underline underline-offset-2 hover:text-[var(--text)]">
                用户协议（CC BY 4.0）
              </Link>{" "}
              分享步骤。
            </p>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              生成作品预览页
            </button>
          </div>
        </form>

        {savedDraft ? (
          <section className="mt-6 rounded-[var(--radius)] border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-400/30 dark:bg-emerald-500/12">
            <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">🎉 作品预览页已生成！</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/90 dark:text-emerald-200/90">
              你可以先在本机看实际展示效果；确认满意后，复制整理好的投稿内容发给站长，审核通过就会正式上架到首页。
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href={`/preview/draft?slug=${encodeURIComponent(savedDraft.slug)}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                立即预览我的作品页 →
              </Link>
              <button
                type="button"
                onClick={handleCopySubmissionPackage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-alt)]"
              >
                {copiedPkg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedPkg ? "已复制投稿内容" : "复制投稿内容发给站长"}
              </button>
              <a
                href={buildGitHubSubmissionUrl(savedDraft)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--dim)] hover:text-[var(--text)]"
              >
                开发者通道：GitHub 提交
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
