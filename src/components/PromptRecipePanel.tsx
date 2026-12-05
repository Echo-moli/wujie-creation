"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
  Wand2,
} from "lucide-react";
import { TOOL_REGISTRY } from "@/data/tools";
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
    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text)]">
      {parts.map((part, idx) => {
        const match = part.match(/^\{\{([^{}]+)\}\}$/);
        if (!match) return <span key={idx}>{part}</span>;
        const key = match[1].trim();
        const custom = variables[key]?.trim();
        return (
          <mark
            key={idx}
            className="mx-0.5 rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-950 dark:bg-amber-400/20 dark:text-amber-200"
          >
            {custom || key}
          </mark>
        );
      })}
    </p>
  );
}

export function PromptRecipePanel({ work }: { work: WorkItem }) {
  const [openSteps, setOpenSteps] = useState<Set<number>>(
    () => new Set(work.promptSteps.map((s) => s.step)),
  );
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeRuleIdx, setActiveRuleIdx] = useState(0);
  const [copiedRule, setCopiedRule] = useState(false);

  const detectedVars = useMemo(
    () => extractVariables(work.promptSteps.map((s) => s.prompt)),
    [work.promptSteps],
  );
  const [varValues, setVarValues] = useState<Record<string, string>>({});

  function toggleStep(step: number) {
    setOpenSteps((prev) => {
      const next = new Set(prev);
      if (next.has(step)) next.delete(step);
      else next.add(step);
      return next;
    });
  }

  async function copyStep(step: number, rawPrompt: string) {
    const resolved = applyVariables(rawPrompt, varValues);
    try {
      await navigator.clipboard.writeText(resolved);
      setCopiedStep(step);
      setTimeout(() => setCopiedStep(null), 2000);
    } catch {}
  }

  async function copyAllSteps() {
    const combined = work.promptSteps
      .map((s) => `【${s.stage}：${s.title}】\n${applyVariables(s.prompt, varValues)}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    } catch {}
  }

  function downloadMarkdownRecipe() {
    const md = formatRecipeAsMarkdown(work, varValues);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${work.slug}-步骤配方.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const ruleFiles = work.ruleFiles ?? [];
  const currentRule = ruleFiles[activeRuleIdx];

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
    <aside className="flex flex-col gap-4">
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-card">
        <h1 className="text-xl font-bold tracking-tight text-[var(--text)]">{work.title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{work.summary}</p>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {work.tools.map((tool) => {
            const info = TOOL_REGISTRY[tool];
            if (!info?.url) {
              return (
                <span
                  key={tool}
                  className="inline-flex items-center rounded-md bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)]"
                >
                  {tool}
                </span>
              );
            }
            return (
              <a
                key={tool}
                href={info.url}
                target="_blank"
                rel="noopener noreferrer"
                title={info.tagline}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                同款工具：{tool}
                <ExternalLink className="h-3 w-3 opacity-80" aria-hidden />
              </a>
            );
          })}
          <span className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
            模型：{work.model}
          </span>
          <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--dim)]">
            耗时 {work.duration} · 约 {work.turns} 轮对话
          </span>
        </div>

        {work.highlights.length > 0 ? (
          <ul className="mt-3.5 space-y-1.5 border-t border-[var(--border)] pt-3 text-xs text-[var(--dim)]">
            {work.highlights.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--dim)]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3.5">
          <button
            type="button"
            onClick={copyAllSteps}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? "已复制全部步骤" : "一键复制全部步骤"}
          </button>
          <button
            type="button"
            onClick={downloadMarkdownRecipe}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-alt)]"
          >
            <Download className="h-3.5 w-3.5" />
            保存文字版教程
          </button>
        </div>
      </div>

      {detectedVars.length > 0 ? (
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-card">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text)]">
            <Wand2 className="h-3.5 w-3.5 text-[var(--dim)]" aria-hidden />
            改几个词，变成你自己的版本（改完直接复制下面步骤）
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {detectedVars.map((v) => (
              <label key={v} className="block">
                <span className="text-[11px] font-medium text-[var(--dim)]">把「{v}」换成：</span>
                <input
                  type="text"
                  value={varValues[v] ?? ""}
                  onChange={(e) => setVarValues((prev) => ({ ...prev, [v]: e.target.value }))}
                  placeholder={v}
                  className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:bg-[var(--surface)] focus:outline-none"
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
              className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleStep(step.step)}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  <span className="rounded bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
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
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand)] hover:text-[var(--text)]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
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
                <div className="border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3.5">
                  <HighlightedPrompt text={step.prompt} variables={varValues} />
                  {step.tip ? (
                    <p className="mt-3 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
                      💡 避坑小贴士：{step.tip}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {ruleFiles.length > 0 && currentRule ? (
        <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[var(--dim)]" aria-hidden />
              <span className="text-xs font-bold text-[var(--text)]">给 AI 的长期要求（规则文件）</span>
              <div className="flex gap-1">
                {ruleFiles.map((rf, idx) => (
                  <button
                    key={rf.filename}
                    type="button"
                    onClick={() => setActiveRuleIdx(idx)}
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
                      idx === activeRuleIdx
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "bg-[var(--surface-alt)] text-[var(--dim)] hover:text-[var(--text)]"
                    }`}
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
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              >
                {copiedRule ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                {copiedRule ? "已复制" : "复制"}
              </button>
              <button
                type="button"
                onClick={downloadRule}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-alt)]"
              >
                <Download className="h-3 w-3" />
                下载
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto bg-[var(--surface-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
            <code>{currentRule.content}</code>
          </pre>
        </div>
      ) : null}
    </aside>
  );
}
