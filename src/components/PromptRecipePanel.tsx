"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  RotateCcw,
  Sparkles,
  Wrench,
} from "lucide-react";
import { TOOL_AFFILIATES } from "@/data/affiliates";
import { formatRecipeAsMarkdown } from "@/lib/repository";
import { applyVariables, extractVariables } from "@/lib/utils";
import type { WorkItem } from "@/types/work";

function HighlightedPrompt({
  text,
  variables,
}: {
  text: string;
  variables: Record<string, string>;
}) {
  const parts = text.split(/(\{\{[^{}]+\}\})/g);
  return (
    <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text)]/90">
      {parts.map((part, idx) => {
        const match = part.match(/^\{\{([^{}]+)\}\}$/);
        if (!match) return <span key={idx}>{part}</span>;
        const key = match[1].trim();
        const val = variables[key]?.trim();
        return (
          <span
            key={idx}
            className="mx-0.5 inline-block rounded px-1.5 py-0.5 font-bold"
            style={
              val
                ? { background: "rgba(184,241,53,0.2)", color: "var(--accent)" }
                : { background: "rgba(255,107,74,0.16)", color: "#ffb19e" }
            }
          >
            {val || part}
          </span>
        );
      })}
    </p>
  );
}

export function PromptRecipePanel({ work }: { work: WorkItem }) {
  const [openSteps, setOpenSteps] = useState<Set<number>>(
    () => new Set(work.promptSteps.map((s) => s.step)),
  );
  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeRuleIdx, setActiveRuleIdx] = useState(0);
  const [copiedRule, setCopiedRule] = useState(false);

  const variables = useMemo(
    () => extractVariables(work.promptSteps.map((s) => s.prompt)),
    [work.promptSteps],
  );

  const ruleFiles = work.ruleFiles ?? [];
  const currentRule = ruleFiles[activeRuleIdx];
  const creatorSlug = work.authorHandle ? work.authorHandle.replace(/^@/, "") : null;

  function toggleStep(stepNum: number) {
    setOpenSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNum)) next.delete(stepNum);
      else next.add(stepNum);
      return next;
    });
  }

  async function copyStep(stepNum: number, rawPrompt: string) {
    const filled = applyVariables(rawPrompt, varValues);
    try {
      await navigator.clipboard.writeText(filled);
      setCopiedStep(stepNum);
      setTimeout(() => setCopiedStep(null), 2000);
    } catch {}
  }

  async function copyFullMarkdown() {
    const md = formatRecipeAsMarkdown(work, varValues);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2200);
    } catch {}
  }

  function downloadFullMarkdown() {
    const md = formatRecipeAsMarkdown(work, varValues);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${work.slug}-recipe.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyRule() {
    if (!currentRule) return;
    try {
      await navigator.clipboard.writeText(currentRule.content);
      setCopiedRule(true);
      setTimeout(() => setCopiedRule(false), 2000);
    } catch {}
  }

  function downloadRule() {
    if (!currentRule) return;
    const blob = new Blob([currentRule.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = currentRule.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <aside className="space-y-4">
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-black tracking-tight">{work.title}</h1>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{work.summary}</p>
          </div>
          {work.isLocalDraft ? (
            <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              本地草稿预览
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--dim)]">
          <span>
            作者：
            {creatorSlug && !work.isLocalDraft ? (
              <Link href={`/creator/${creatorSlug}`} className="font-bold text-[var(--accent)] hover:underline">
                {work.author}
              </Link>
            ) : (
              <strong className="text-[var(--text)]">{work.author}</strong>
            )}
          </span>
          <span>·</span>
          <span>模型：{work.model}</span>
          <span>·</span>
          <span>
            耗时 {work.duration} / {work.turns} 轮
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {work.tools.map((tool) => {
            const info = TOOL_AFFILIATES[tool];
            return (
              <a
                key={tool}
                href={info.url}
                target="_blank"
                rel="noopener noreferrer"
                title={info.tagline}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Wrench className="h-3 w-3 text-[var(--accent)]" aria-hidden />
                {tool}
                <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden />
              </a>
            );
          })}
        </div>

        {work.highlights.length > 0 ? (
          <ul className="mt-3 space-y-1 border-t border-[var(--border)]/70 pt-3 text-xs text-[var(--dim)]">
            {work.highlights.map((h) => (
              <li key={h} className="flex items-start gap-1.5">
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[var(--accent)]" aria-hidden />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)]/70 pt-3">
          <button
            type="button"
            onClick={copyFullMarkdown}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-ink)]"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
            {copiedAll ? "已复制完整 Markdown 配方" : "一键复制完整配方"}
          </button>

          <button
            type="button"
            onClick={downloadFullMarkdown}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
          >
            <Download className="h-3.5 w-3.5" />
            导出 .md
          </button>
        </div>
      </div>

      {variables.length > 0 ? (
        <div className="rounded-[var(--radius)] border border-[var(--accent)]/30 bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-extrabold text-[var(--accent)]">
                🎛️ 填空式变量替换（自动同步到下方全部步骤）
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--dim)]">
                把 {"{{变量}}"} 改成你的主题，复制即可直接喂给 AI 复刻
              </p>
            </div>
            {Object.values(varValues).some((v) => v.trim()) ? (
              <button
                type="button"
                onClick={() => setVarValues({})}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)] hover:text-[var(--text)]"
              >
                <RotateCcw className="h-3 w-3" />
                清空
              </button>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {variables.map((v) => (
              <label key={v} className="space-y-1 text-[11px]">
                <span className="font-bold text-[var(--dim)]">{`{{${v}}}`}</span>
                <input
                  type="text"
                  value={varValues[v] ?? ""}
                  onChange={(e) =>
                    setVarValues((prev) => ({ ...prev, [v]: e.target.value }))
                  }
                  placeholder={`替换为自定义「${v}」`}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--dim)]/70 focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2.5">
        {work.promptSteps.map((step) => {
          const isOpen = openSteps.has(step.step);
          const isCopied = copiedStep === step.step;
          return (
            <div
              key={step.step}
              className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleStep(step.step)}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    {step.stage}
                  </span>
                  <span className="text-sm font-bold text-[var(--text)]">{step.title}</span>
                  {isOpen ? (
                    <ChevronUp className="ml-auto h-4 w-4 shrink-0 text-[var(--dim)]" />
                  ) : (
                    <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-[var(--dim)]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => copyStep(step.step, step.prompt)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      复制
                    </>
                  )}
                </button>
              </div>

              {isOpen ? (
                <div className="border-t border-[var(--border)]/70 bg-[var(--bg)]/50 px-4 py-3">
                  <HighlightedPrompt text={step.prompt} variables={varValues} />
                  {step.tip ? (
                    <p className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)]/60 px-3 py-2 text-xs text-[var(--dim)]">
                      💡 避坑提示：{step.tip}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {ruleFiles.length > 0 && currentRule ? (
        <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden />
              <span className="text-xs font-extrabold">全局规则文件</span>
              <div className="flex gap-1">
                {ruleFiles.map((rf, idx) => (
                  <button
                    key={rf.filename}
                    type="button"
                    onClick={() => setActiveRuleIdx(idx)}
                    className="rounded-md px-2 py-0.5 text-xs font-bold"
                    style={
                      idx === activeRuleIdx
                        ? { background: "var(--accent)", color: "var(--accent-ink)" }
                        : { background: "var(--surface-alt)", color: "var(--dim)" }
                    }
                  >
                    {rf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyRule}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
              >
                {copiedRule ? (
                  <Check className="h-3 w-3 text-[var(--accent)]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedRule ? "已复制" : "复制"}
              </button>
              <button
                type="button"
                onClick={downloadRule}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--border)]"
              >
                <Download className="h-3 w-3" />
                下载
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto bg-[#0b0b0e] p-4 text-xs leading-relaxed text-[var(--text)]/85">
            <code>{currentRule.content}</code>
          </pre>
        </div>
      ) : null}
    </aside>
  );
}