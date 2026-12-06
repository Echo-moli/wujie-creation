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

const SAMPLE_CHAT = `用户：使用 Trae 搭配 DeepSeek-V4-Pro 构建一个「日程倒计时」网页应用，采用简洁卡片风格，支持添加和删除重要节点卡片，数据保存在浏览器本地存储中。
助手：已完成基础页面结构与倒计时计算模块。
用户：请增加卡片标签配色切换功能，并适配移动端竖屏排版。`;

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
      stage: "步骤 01 · 初始化",
      title: "构建核心页面结构与基础功能",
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
      setErrors(["请粘贴不少于 10 个字的对话记录，或点击右上角「填充示例文本」"]);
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
        data.warning || "已整理作品信息与复现步骤，请核对下方表单并补充访问链接。",
      );
    } catch {
      setErrors(["网络请求异常，请稍后重试"]);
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
        stage: `步骤 ${String(prev.length + 1).padStart(2, "0")}`,
        title: "补充迭代步骤",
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
      <SubPageHeader badge="提交作品" activePage="submit" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 pb-20">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            提交作品
          </h1>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--dim)]">
            审核收录 · 免费提交
          </span>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          导入与 AI 工具的对话记录，系统将自动过滤敏感信息并整理为结构化复现步骤。
        </p>

        {/* Step 1 Card */}
        <section className="shadow-card mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                步骤 01
              </span>
              <h2 className="text-base font-bold text-[var(--text)]">
                导入对话记录（可选）
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setRawChat(SAMPLE_CHAT)}
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
            >
              填充示例文本
            </button>
          </div>

          <textarea
            value={rawChat}
            onChange={(e) => setRawChat(e.target.value)}
            rows={5}
            placeholder="粘贴与 Trae / Cursor / 通义灵码 / 豆包等工具的对话记录…"
            className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)] transition-colors focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 dark:focus:ring-[#38BDF8]/20"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--dim)]">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
              整理前自动脱敏手机号、邮箱、密钥与内网地址，服务端不保存原始对话记录
            </span>

            <button
              type="button"
              onClick={handleExtract}
              disabled={extracting}
              className="hover-shadow-brand inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              {extracting ? "正在整理…" : "智能整理步骤"}
            </button>
          </div>

          {redactedCount > 0 ? (
            <p className="mt-3 inline-flex w-full items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
              已自动脱敏 {redactedCount} 处敏感信息（密钥 / 手机号 / 邮箱 / 内网地址）。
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
          <section className="shadow-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                步骤 02
              </span>
              <h2 className="text-base font-bold text-[var(--text)]">
                作品信息与技术栈
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">作品名称 *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：日程倒计时"
                  className={INPUT_CLASS}
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">作者署名 *</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="输入展示昵称或姓名"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                作品简介（不少于 10 字）*
              </span>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={2}
                placeholder="简明描述作品的核心功能与适用场景…"
                className={INPUT_CLASS}
              />
            </label>

            <div className="mt-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">应用形态</span>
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
                <span className="text-xs font-semibold text-[var(--text-secondary)]">所属场景</span>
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
                <span className="text-xs font-semibold text-[var(--text-secondary)]">制作耗时</span>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="例如：30 分钟"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="mt-5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                使用的 Agent 工具（可多选）
              </span>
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

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  使用的大模型版本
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
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  或手动输入具体型号
                </span>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="例如：DeepSeek-V4-Pro / Step 5 / MiniMax M4"
                  className={INPUT_CLASS}
                />
              </label>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="text-xs font-bold text-[var(--text)]">访问与体验入口</div>

              {type === "web" ? (
                <label className="mt-3 block">
                  <span className="text-xs text-[var(--dim)]">在线访问地址（https://）*</span>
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
                    <span className="text-xs text-[var(--dim)]">官方小程序码图片地址（推荐）</span>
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
                      微信口令（小程序右上角「复制链接」获取）
                    </span>
                    <input
                      type="text"
                      value={wxCommand}
                      onChange={(e) => setWxCommand(e.target.value)}
                      placeholder="#小程序://名称/xxxxxx"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              ) : null}

              {type === "app" ? (
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">网页演示地址（选填）</span>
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
                        iOS 下载地址（App Store / TestFlight）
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
                      <span className="text-xs text-[var(--dim)]">Android 下载地址</span>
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
                      className="rounded border-[var(--border-strong)] accent-[var(--brand)]"
                    />
                    iOS 地址为 TestFlight 公测链接
                  </label>
                </div>
              ) : null}

              {type === "extension" || type === "desktop" ? (
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">应用商店或发布页地址 *</span>
                    <input
                      type="url"
                      value={storeUrl}
                      onChange={(e) => setStoreUrl(e.target.value)}
                      placeholder="https://..."
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">在线演示地址（选填）</span>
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
          <section className="shadow-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                  步骤 03
                </span>
                <h2 className="text-base font-bold text-[var(--text)]">复现步骤与提示词</h2>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              >
                <Plus className="h-3.5 w-3.5" />
                新增步骤
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--dim)]">
              使用双花括号标记可变参数（如{" "}
              <code className="rounded bg-[var(--surface-alt)] px-1.5 py-0.5 font-mono text-[var(--text)]">
                {"{{主题名称}}"}
              </code>
              ），访客可在作品详情页直接替换参数并复制。
            </p>

            <div className="mt-4 space-y-3">
              {steps.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--dim)]">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={s.title}
                      onChange={(e) => updateStep(idx, { title: e.target.value })}
                      placeholder={`步骤 ${idx + 1} 标题`}
                      className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] focus:border-[var(--brand)] focus:outline-none"
                    />
                    {steps.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label="删除此步骤"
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
                    placeholder="填写该步骤的核心提示词…"
                    className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs leading-relaxed text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={s.tip ?? ""}
                    onChange={(e) => updateStep(idx, { tip: e.target.value })}
                    placeholder="注意事项或补充说明（选填）"
                    className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--dim)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </section>

          {errors.length > 0 ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300">
              <p className="font-bold">请完善以下必填信息：</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="shadow-card flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
            <p className="text-xs text-[var(--dim)]">
              提交即表示你确认作品为本人原创或已获合法授权，并同意按{" "}
              <Link href="/terms" className="text-[var(--text)] underline underline-offset-2">
                用户协议（CC BY 4.0）
              </Link>{" "}
              公开文字配方。
            </p>

            <button
              type="submit"
              className="hover-shadow-brand inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-all hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              保存并预览效果
            </button>
          </div>
        </form>

        {savedDraft ? (
          <section className="mt-6 rounded-[var(--radius)] border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-400/30 dark:bg-emerald-500/12">
            <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
              本地预览已生成
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/90 dark:text-emerald-200/90">
              草稿已保存至当前浏览器。请先预览展示效果，确认无误后可复制投稿文本发送至 wjm86179@gmail.com，或直接通过 GitHub 提交收录申请，审核通过后将在作品广场公开展示。
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href={`/preview/draft?slug=${encodeURIComponent(savedDraft.slug)}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                预览展示效果 →
              </Link>
              <button
                type="button"
                onClick={handleCopySubmissionPackage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-alt)]"
              >
                {copiedPkg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedPkg ? "已复制投稿文本" : "复制投稿文本"}
              </button>
              <a
                href={buildGitHubSubmissionUrl(savedDraft)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                通过 GitHub 提交收录
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
              <a
                href={`mailto:wjm86179@gmail.com?subject=${encodeURIComponent(`【无界造物投稿】${savedDraft.title}`)}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
              >
                发送邮件投稿（wjm86179@gmail.com）
              </a>
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
