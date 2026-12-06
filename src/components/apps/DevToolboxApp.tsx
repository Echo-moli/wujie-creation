"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";

type Tab = "json" | "timestamp" | "codec";

function jsonToTs(value: unknown, rootName = "RootObject"): string {
  if (value === null || typeof value !== "object") {
    return `export type ${rootName} = ${typeof value};`;
  }
  if (Array.isArray(value)) {
    const first = value[0];
    if (first && typeof first === "object" && !Array.isArray(first)) {
      return `${jsonToTs(first, `${rootName}Item`)}\n\nexport type ${rootName} = ${rootName}Item[];`;
    }
    return `export type ${rootName} = ${first !== undefined ? typeof first : "unknown"}[];`;
  }
  const lines = [`export interface ${rootName} {`];
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
    const t =
      v === null
        ? "null"
        : Array.isArray(v)
          ? `${v[0] !== undefined ? typeof v[0] : "unknown"}[]`
          : typeof v === "object"
            ? "Record<string, unknown>"
            : typeof v;
    lines.push(`  ${key}: ${t};`);
  }
  lines.push("}");
  return lines.join("\n");
}

const SAMPLE_JSON = `{"site":"无界造物 WUJIE","models":["DeepSeek-V4-Pro","Kimi-K3","GLM-5.3"],"localOnly":true,"count":6}`;

export function DevToolboxApp() {
  const [tab, setTab] = useState<Tab>("json");
  const [jsonIn, setJsonIn] = useState(SAMPLE_JSON);
  const [jsonOut, setJsonOut] = useState("");
  const [jsonErr, setJsonErr] = useState("");
  const [nowSec, setNowSec] = useState<number | null>(null);
  const [tsInput, setTsInput] = useState("");
  const [codecIn, setCodecIn] = useState("无界造物 WUJIE — 纯本地编解码");
  const [codecOut, setCodecOut] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const initial = Math.floor(Date.now() / 1000);
    setNowSec(initial);
    setTsInput(String(initial));
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  function runJson(mode: "pretty" | "minify" | "ts") {
    try {
      const parsed = JSON.parse(jsonIn);
      setJsonErr("");
      if (mode === "pretty") setJsonOut(JSON.stringify(parsed, null, 2));
      else if (mode === "minify") setJsonOut(JSON.stringify(parsed));
      else setJsonOut(jsonToTs(parsed));
    } catch (e) {
      setJsonErr(e instanceof Error ? e.message : "JSON 语法错误");
    }
  }

  function runCodec(mode: "b64e" | "b64d" | "urle" | "urld") {
    try {
      if (mode === "b64e") {
        const bytes = new TextEncoder().encode(codecIn);
        let bin = "";
        bytes.forEach((b) => (bin += String.fromCharCode(b)));
        setCodecOut(btoa(bin));
      } else if (mode === "b64d") {
        const bin = atob(codecIn.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setCodecOut(new TextDecoder().decode(bytes));
      } else if (mode === "urle") {
        setCodecOut(encodeURIComponent(codecIn));
      } else {
        setCodecOut(decodeURIComponent(codecIn));
      }
    } catch {
      setCodecOut("解码失败：请检查输入格式是否正确");
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  const parsedTs = (() => {
    const num = Number(tsInput.trim());
    if (!Number.isFinite(num) || tsInput.trim() === "") return "请输入有效数字时间戳";
    const ms = tsInput.trim().length <= 10 ? num * 1000 : num;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return "无效时间";
    return d.toLocaleString("zh-CN", { hour12: false });
  })();

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-4 text-[#0F172A]">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold">零上传隐私开发工具箱</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              离线纯本地
            </span>
          </div>
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
            {(
              [
                ["json", "JSON / TS"],
                ["timestamp", "时间戳"],
                ["codec", "Base64 / URL"],
              ] as [Tab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  tab === k ? "bg-white text-[#0F172A] shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "json" ? (
          <div className="mt-3 space-y-3">
            <textarea
              rows={5}
              value={jsonIn}
              onChange={(e) => setJsonIn(e.target.value)}
              placeholder="贴入 JSON 文本..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => runJson("pretty")}
                className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                格式化美化
              </button>
              <button
                type="button"
                onClick={() => runJson("minify")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                压缩单行
              </button>
              <button
                type="button"
                onClick={() => runJson("ts")}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                生成 TypeScript 接口
              </button>
              {jsonOut ? (
                <button
                  type="button"
                  onClick={() => copyText(jsonOut)}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "已复制" : "复制结果"}
                </button>
              ) : null}
            </div>
            {jsonErr ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-mono text-xs text-rose-700">
                {jsonErr}
              </div>
            ) : null}
            {jsonOut ? (
              <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-[#0F172A] p-3 font-mono text-xs text-cyan-200">
                {jsonOut}
              </pre>
            ) : null}
          </div>
        ) : tab === "timestamp" ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <div className="text-[11px] text-slate-500">当前 Unix 秒级时间戳</div>
                <div className="font-mono text-xl font-bold text-indigo-600">
                  {nowSec ?? "----------"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (nowSec !== null) void copyText(String(nowSec));
                }}
                className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                {copied ? "已复制" : "复制当前"}
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <label className="block font-medium text-slate-600">输入秒或毫秒时间戳：</label>
              <input
                type="text"
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5 text-sm font-semibold text-indigo-900">
                本地时间：{parsedTs}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <textarea
              rows={4}
              value={codecIn}
              onChange={(e) => setCodecIn(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runCodec("b64e")}
                className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                Base64 编码
              </button>
              <button
                type="button"
                onClick={() => runCodec("b64d")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Base64 解码
              </button>
              <button
                type="button"
                onClick={() => runCodec("urle")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                URL 编码
              </button>
              <button
                type="button"
                onClick={() => runCodec("urld")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                URL 解码
              </button>
            </div>
            {codecOut ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs break-all text-slate-800">
                {codecOut}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
