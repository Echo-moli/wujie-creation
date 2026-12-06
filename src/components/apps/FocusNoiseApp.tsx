"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

type Mode = "focus" | "short" | "long";
type NoiseKind = "off" | "rain" | "wind" | "white";

const MODE_META: Record<Mode, { label: string; seconds: number; accent: string }> = {
  focus: { label: "深度专注", seconds: 25 * 60, accent: "#4F46E5" },
  short: { label: "短休 5 分", seconds: 5 * 60, accent: "#06B6D4" },
  long: { label: "长休 15 分", seconds: 15 * 60, accent: "#10B981" },
};

const NOISE_LABELS: { id: NoiseKind; label: string }[] = [
  { id: "off", label: "静音" },
  { id: "rain", label: "微雨声" },
  { id: "wind", label: "山间风" },
  { id: "white", label: "纯白噪" },
];

const TODAY_KEY = "wujie_app_pomodoro_count_v1";

export function FocusNoiseApp() {
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODE_META.focus.seconds);
  const [running, setRunning] = useState(false);
  const [taskName, setTaskName] = useState("完成今日核心方案");
  const [noise, setNoise] = useState<NoiseKind>("off");
  const [volume, setVolume] = useState(0.3);
  const [completedToday, setCompletedToday] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TODAY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { date: string; count: number };
        const today = new Date().toISOString().slice(0, 10);
        if (parsed.date === today) setCompletedToday(parsed.count);
      }
    } catch {}
  }, []);

  function stopNoise() {
    try {
      sourceRef.current?.stop();
      sourceRef.current?.disconnect();
    } catch {}
    sourceRef.current = null;
  }

  function startNoise(kind: NoiseKind, vol: number) {
    stopNoise();
    if (kind === "off") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") void ctx.resume();

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (kind === "white") {
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
    } else if (kind === "rain") {
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.08) * 1.3;
      }
    } else {
      let last = 0;
      for (let i = 0; i < bufferSize; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;
        data[i] = last * 3.2;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === "wind" ? "lowpass" : kind === "rain" ? "bandpass" : "lowpass";
    filter.frequency.value = kind === "wind" ? 420 : kind === "rain" ? 1400 : 2800;

    const gain = ctx.createGain();
    gain.gain.value = vol * 0.35;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    sourceRef.current = src;
    gainRef.current = gain;
  }

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume * 0.35;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopNoise();
      void audioCtxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "focus") {
            setCompletedToday((c) => {
              const next = c + 1;
              try {
                localStorage.setItem(
                  TODAY_KEY,
                  JSON.stringify({ date: new Date().toISOString().slice(0, 10), count: next }),
                );
              } catch {}
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode]);

  function switchMode(next: Mode) {
    setMode(next);
    setRunning(false);
    setSecondsLeft(MODE_META[next].seconds);
  }

  function selectNoise(kind: NoiseKind) {
    setNoise(kind);
    startNoise(kind, volume);
  }

  const total = MODE_META[mode].seconds;
  const pct = (total - secondsLeft) / total;
  const r = 86;
  const circ = 2 * Math.PI * r;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] p-4 text-[#F8FAFC]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#13141C] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs">
            {(Object.keys(MODE_META) as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  mode === m ? "bg-white text-[#09090B]" : "text-slate-400 hover:text-white"
                }`}
              >
                {MODE_META[m].label}
              </button>
            ))}
          </div>
          <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
            今日 {completedToday} 个番茄
          </span>
        </div>

        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="输入当前专注任务..."
          className="mt-4 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-sm font-medium text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />

        <div className="relative mx-auto my-5 flex h-52 w-52 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke={MODE_META[mode].accent}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct)}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute text-center">
            <div className="font-mono text-4xl font-bold tracking-tight">
              {mm}:{ss}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {running ? "专注进行中" : secondsLeft === 0 ? "本轮已完成" : "准备就绪"}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-6 py-2.5 text-sm font-bold text-[#09090B] transition-transform hover:bg-sky-300 active:scale-95"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "暂停" : "开始专注"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(MODE_META[mode].seconds);
            }}
            aria-label="重置计时"
            className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              {noise === "off" ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-sky-400" />}
              Web Audio 实时环境音（零音频下载）
            </span>
            {noise !== "off" ? (
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-20 accent-sky-400"
              />
            ) : null}
          </div>
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {NOISE_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectNoise(item.id)}
                className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  noise === item.id
                    ? "bg-sky-400/20 text-sky-300 ring-1 ring-sky-400/40"
                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
