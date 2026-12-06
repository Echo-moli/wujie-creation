"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

interface Phase {
  label: string;
  seconds: number;
  scale: number;
}

const PATTERNS: Record<string, { name: string; desc: string; phases: Phase[] }> = {
  "478": {
    name: "4-7-8 助眠",
    desc: "睡前放空与缓解紧张",
    phases: [
      { label: "缓慢吸气", seconds: 4, scale: 1.25 },
      { label: "屏息保持", seconds: 7, scale: 1.25 },
      { label: "彻底呼气", seconds: 8, scale: 0.78 },
    ],
  },
  box: {
    name: "4-4-4-4 箱式",
    desc: "快速平复情绪与找回专注",
    phases: [
      { label: "吸气", seconds: 4, scale: 1.22 },
      { label: "屏息", seconds: 4, scale: 1.22 },
      { label: "呼气", seconds: 4, scale: 0.8 },
      { label: "停顿", seconds: 4, scale: 0.8 },
    ],
  },
  calm: {
    name: "5-5 稳心率",
    desc: "均匀节律舒缓压力",
    phases: [
      { label: "深吸气", seconds: 5, scale: 1.22 },
      { label: "慢呼气", seconds: 5, scale: 0.8 },
    ],
  },
};

export function BreathSpaceApp() {
  const [patternKey, setPatternKey] = useState<string>("478");
  const [active, setActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [remain, setRemain] = useState(PATTERNS["478"].phases[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [chime, setChime] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);

  const pattern = PATTERNS[patternKey];
  const currentPhase = pattern.phases[phaseIdx] ?? pattern.phases[0];

  function playSoftTone(freq: number) {
    if (!chime) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch {}
  }

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setRemain((r) => {
        if (r > 1) return r - 1;
        setPhaseIdx((prevIdx) => {
          const nextIdx = (prevIdx + 1) % pattern.phases.length;
          if (nextIdx === 0) setCycles((c) => c + 1);
          playSoftTone(nextIdx === 0 ? 432 : 348);
          setRemain(pattern.phases[nextIdx].seconds);
          return nextIdx;
        });
        return 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, patternKey, chime]);

  function selectPattern(key: string) {
    setPatternKey(key);
    setActive(false);
    setPhaseIdx(0);
    setRemain(PATTERNS[key].phases[0].seconds);
    setCycles(0);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#09090B] via-[#0F172A] to-[#09090B] p-5 text-[#F8FAFC]">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs">
          {Object.entries(PATTERNS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => selectPattern(key)}
              className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                patternKey === key ? "bg-sky-400 text-[#09090B]" : "text-slate-400 hover:text-white"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">{pattern.desc}</p>

        <div className="relative mx-auto my-10 flex h-56 w-56 items-center justify-center">
          <div
            className="absolute h-44 w-44 rounded-full bg-cyan-400/15 blur-2xl transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${active ? currentPhase.scale * 1.15 : 0.9})` }}
          />
          <div
            className="flex h-40 w-40 flex-col items-center justify-center rounded-full border border-sky-300/30 bg-gradient-to-br from-indigo-500/30 to-cyan-400/25 shadow-[0_0_50px_rgba(56,189,248,0.2)] backdrop-blur-md transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${active ? currentPhase.scale : 1})` }}
          >
            <div className="text-base font-bold tracking-wide text-white">
              {active ? currentPhase.label : "准备开始"}
            </div>
            <div className="mt-1 font-mono text-3xl font-bold text-sky-300">
              {active ? `${remain}s` : "00"}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!active) playSoftTone(432);
              setActive((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-[#09090B] transition-transform hover:bg-sky-100 active:scale-95"
          >
            {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {active ? "暂停节律" : "开始呼吸"}
          </button>
          <button
            type="button"
            onClick={() => setChime((v) => !v)}
            aria-label="切换提示音"
            className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-slate-300 hover:bg-white/10"
          >
            {chime ? <Volume2 className="h-4 w-4 text-sky-300" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>

        <p className="mt-4 font-mono text-xs text-slate-400">已完成 {cycles} 轮完整呼吸</p>
      </div>
    </div>
  );
}
