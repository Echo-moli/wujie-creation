"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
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

const SAMPLE_CHAT = `我：帮我用 Trae + DeepSeek-V4-Pro 做一个「极简倒数日」网页，深色背景配荧光绿数字，可以添加「考研倒计时」「发工资倒计时」等卡片，数据保存在浏览器里。
AI：好的，我先搭建页面结构和倒计时计算逻辑……
我：再帮我加一个点击卡片切换背景配色的功能，手机打开也要排版好看。`;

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
    <main className="mx-auto max-w-4xl px-4 py-8 pb-20 text-[var(--text)]">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3.5 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          返回首页
        </Link>
        <span className="text-xs text-[var(--dim)]">先审后发 · 零门槛投稿</span>
      </div>

      <h1 className="mt-5 text-2xl font-black tracking-tight sm:text-3xl">
        把你的 AI 作品分享给更多人
      </h1>
      <p className="mt-1.5 text-sm text-[var(--dim)]">
        把你和 AI 的聊天记录贴进来，系统会自动帮你隐去隐私并整理成清晰的步骤卡片。
      </p>

      <section className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-black text-[var(--accent-ink)]">
              第 1 步
            </span>
            <h2 className="text-base font-extrabold">粘贴和 AI 的聊天记录（可选，但最省事）</h2>
          </div>
          <button
            type="button"
            onClick={() => setRawChat(SAMPLE_CHAT)}
            className="text-xs font-bold text-[var(--accent)] hover:underline"
          >
            填入示例试试看
          </button>
        </div>

        <textarea
          value={rawChat}
          onChange={(e) => setRawChat(e.target.value)}
          rows={5}
          placeholder="把你和 Trae / Cursor / 通义灵码 / 豆包 等工具的聊天记录整段粘贴到这里…"
          className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--dim)]/60 focus:border-[var(--accent)] focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--dim)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden />
            提交整理前会自动清除手机号、邮箱和密钥，服务器不保存原始聊天记录
          </span>

          <button
            type="button"
            onClick={handleExtract}
            disabled={extracting}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold disabled:opacity-60"
            style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
          >
            {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {extracting ? "正在帮你整理…" : "AI 一键整理成步骤"}
          </button>
        </div>

        {redactedCount > 0 ? (
          <p className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            🛡️ 已自动帮你脱敏 {redactedCount} 处疑似隐私信息（密钥 / 手机号 / 邮箱 / 内网地址）。
          </p>
        ) : null}

        {extractNotice ? (
          <p className="mt-3 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-2 text-xs text-[var(--accent)]">
            {extractNotice}
          </p>
        ) : null}
      </section>

      <form onSubmit={handleSaveDraft} className="mt-6 space-y-6">
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-black text-[var(--accent-ink)]">
              第 2 步
            </span>
            <h2 className="text-base font-extrabold">填写作品基本信息、Agent 与具体模型</h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">作品名称 *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：极简倒数日"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">你的昵称 *</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="例如：小明"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="text-xs font-bold text-[var(--dim)]">一句话介绍（至少 10 个字）*</span>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
              placeholder="告诉大家这个作品是干嘛的、有什么好玩的地方…"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">作品形态</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as WorkType)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                {WORK_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>{opt.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">作品场景</span>
              <select
                value={scene}
                onChange={(e) => setScene(e.target.value as SceneCategory)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                {SCENE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">大约花了多久</span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="例如：30 分钟"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          {/* Agent grouped selector */}
          <div className="mt-5">
            <span className="text-xs font-bold text-[var(--dim)]">使用的 Agent（可多选）</span>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {AGENT_GROUPS.map((grp) => (
                <div key={grp.group} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
                  <div className="text-[11px] font-bold text-[var(--accent)]">{grp.group}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {grp.items.map((item) => {
                      const active = tools.includes(item.name);
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => toggleTool(item.name)}
                          className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                          style={
                            active
                              ? { borderColor: "var(--accent)", background: "var(--accent)", color: "var(--accent-ink)" }
                              : { borderColor: "var(--border)", color: "var(--dim)" }
                          }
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
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold text-[var(--dim)]">选择具体模型（2026 最新国模 + 海外）</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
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
              <span className="text-xs font-bold text-[var(--dim)]">或手动输入最新具体型号</span>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="例如：DeepSeek-V4-Pro / Step 5 / MiniMax M4"
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
            <div className="text-xs font-extrabold text-[var(--accent)]">大家怎么体验你的作品？</div>

            {type === "web" ? (
              <label className="mt-3 block">
                <span className="text-xs text-[var(--dim)]">在线访问网址（以 https:// 开头）*</span>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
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
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--dim)]">微信口令（从小程序右上角「复制链接」获取）</span>
                  <input
                    type="text"
                    value={wxCommand}
                    onChange={(e) => setWxCommand(e.target.value)}
                    placeholder="#小程序://你的小程序/xxxxxx"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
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
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">苹果端链接（App Store / TestFlight）</span>
                    <input
                      type="url"
                      value={iosUrl}
                      onChange={(e) => setIosUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-[var(--dim)]">安卓端下载链接</span>
                    <input
                      type="url"
                      value={androidUrl}
                      onChange={(e) => setAndroidUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--dim)]">
                  <input type="checkbox" checked={isTestFlight} onChange={(e) => setIsTestFlight(e.target.checked)} />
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
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--dim)]">在线演示页面链接（选填）</span>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-black text-[var(--accent-ink)]">
                第 3 步
              </span>
              <h2 className="text-base font-extrabold">核对给别人抄作业的步骤</h2>
            </div>
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-bold hover:bg-[var(--border)]"
            >
              <Plus className="h-3.5 w-3.5" />
              加一步
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[var(--dim)]">
            小技巧：把关键词用双花括号括起来，比如 <code className="text-[var(--accent)]">{"{{倒数日}}"}</code>，别人浏览时就能直接改成自己的主题。
          </p>

          <div className="mt-4 space-y-3">
            {steps.map((s, idx) => (
              <div key={idx} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={s.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                    placeholder={`第 ${idx + 1} 步标题`}
                    className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold focus:border-[var(--accent)] focus:outline-none"
                  />
                  {steps.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeStep(idx)}
                      aria-label="删除这一步"
                      className="rounded-full p-1.5 text-[var(--dim)] hover:text-[var(--coral)]"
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
                  className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs leading-relaxed focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  type="text"
                  value={s.tip ?? ""}
                  onChange={(e) => updateStep(idx, { tip: e.target.value })}
                  placeholder="避坑小贴士（选填）"
                  className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--dim)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {errors.length > 0 ? (
          <div className="rounded-xl border border-[var(--coral)]/40 bg-[var(--coral)]/10 p-4 text-xs text-[var(--coral)]">
            <p className="font-extrabold">还有这几项需要补充：</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--dim)]">
            提交即表示确认作品为本人原创或已获授权，并同意按{" "}
            <Link href="/terms" className="underline hover:text-[var(--text)]">用户协议（CC BY 4.0）</Link>{" "}
            分享步骤。
          </p>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-extrabold"
            style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            生成作品预览页
          </button>
        </div>
      </form>

      {savedDraft ? (
        <section className="mt-8 rounded-[var(--radius)] border border-[var(--accent)]/50 bg-[var(--accent)]/10 p-5">
          <h3 className="text-base font-black text-[var(--accent)]">🎉 作品预览页已生成！</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)]/90">
            你可以先在本机看实际展示效果；确认满意后，复制整理好的投稿内容发给站长，审核通过就会正式上架到首页。
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href={`/preview/draft?slug=${encodeURIComponent(savedDraft.slug)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
            >
              立即预览我的作品页 →
            </Link>
            <button
              type="button"
              onClick={handleCopySubmissionPackage}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-alt)]"
            >
              {copiedPkg ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedPkg ? "已复制投稿内容" : "复制投稿内容发给站长"}
            </button>
            <a
              href={buildGitHubSubmissionUrl(savedDraft)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-bold text-[var(--dim)] hover:text-[var(--text)]"
            >
              开发者通道：GitHub 提交
              <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </div>
        </section>
      ) : null}
    </main>
  );
}