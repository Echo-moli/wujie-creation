"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, RotateCw, Trash2 } from "lucide-react";

const PRESETS: Record<string, string[]> = {
  "打工人午饭": ["黄焖鸡米饭", "兰州拉面", "猪脚饭", "轻食沙拉", "麻辣烫", "沙县小吃", "咖喱猪排饭", "酸菜鱼"],
  "深夜宵夜": ["烧烤羊肉串", "小龙虾", "潮汕砂锅粥", "螺蛳粉", "炸鸡啤酒", "烤冷面"],
  "减脂轻食": ["鸡胸肉荞麦面", "牛肉波奇饭", "三文鱼沙拉", "番茄牛腩汤", "蒸红薯+蛋奶", "白灼虾仁"],
  "聚餐硬菜": ["重庆老火锅", "潮汕牛肉锅", "日式烧肉", "北京烤鸭", "粤式早茶", "湘菜小炒肉"],
};

const PALETTE = ["#4F46E5", "#06B6D4", "#0EA5E9", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6", "#F97316"];

export function EatWheelApp() {
  const [preset, setPreset] = useState<string>("打工人午饭");
  const [items, setItems] = useState<string[]>(PRESETS["打工人午饭"]);
  const [newItem, setNewItem] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const angleRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function drawWheel(angle: number, list: string[]) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 280;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const r = 128;
    const n = Math.max(list.length, 1);
    const arc = (Math.PI * 2) / n;

    for (let i = 0; i < n; i++) {
      const start = angle + i * arc;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 12px system-ui, -apple-system, sans-serif";
      const label = list[i].length > 7 ? `${list[i].slice(0, 6)}…` : list[i];
      ctx.fillText(label, r - 14, 4);
      ctx.restore();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#0F172A";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    ctx.restore();
  }

  useEffect(() => {
    drawWheel(angleRef.current, items);
  }, [items]);

  function spin() {
    if (spinning || items.length < 2) return;
    setSpinning(true);
    setResult(null);

    const startAngle = angleRef.current;
    const extraTurns = 5 + Math.random() * 4;
    const targetDelta = extraTurns * Math.PI * 2 + Math.random() * Math.PI * 2;
    const duration = 3600;
    const t0 = performance.now();

    function frame(now: number) {
      const elapsed = now - t0;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3.6);
      const current = startAngle + targetDelta * eased;
      angleRef.current = current;
      drawWheel(current, items);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        setSpinning(false);
        // Pointer is at top (-PI/2)
        const normalized = (((-Math.PI / 2 - current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(normalized / ((Math.PI * 2) / items.length)) % items.length;
        setResult(items[idx]);
      }
    }

    requestAnimationFrame(frame);
  }

  function addItem() {
    const clean = newItem.trim();
    if (!clean || items.includes(clean)) return;
    setItems((prev) => [...prev, clean]);
    setNewItem("");
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-4 text-[#0F172A]">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-base font-bold">今天吃什么 · 幸运转盘</h1>
          <div className="flex flex-wrap gap-1">
            {Object.keys(PRESETS).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPreset(key);
                  setItems(PRESETS[key]);
                  setResult(null);
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  preset === key
                    ? "bg-[#0F172A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="relative my-5 flex flex-col items-center">
          <div className="z-10 -mb-2 h-0 w-0 border-x-[10px] border-t-[16px] border-x-transparent border-t-[#0F172A]" />
          <canvas ref={canvasRef} className="h-[280px] w-[280px]" />

          <button
            type="button"
            onClick={spin}
            disabled={spinning || items.length < 2}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:brightness-110 active:scale-95 disabled:opacity-50"
          >
            <RotateCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
            {spinning ? "正在帮你决定..." : "转一下！"}
          </button>

          {result ? (
            <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-center text-sm font-bold text-indigo-700">
              就决定是你了：{result}
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-100 pt-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addItem();
              }}
              placeholder="添加你想吃的选项..."
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
            >
              <Plus className="h-3.5 w-3.5" />
              添加
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {items.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {item}
                {items.length > 2 ? (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x !== item))}
                    aria-label={`移除 ${item}`}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                ) : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
