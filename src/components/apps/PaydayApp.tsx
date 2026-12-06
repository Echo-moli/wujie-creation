"use client";

import { useEffect, useMemo, useState } from "react";
import { Briefcase, CalendarClock, Eye, EyeOff, RotateCcw, Wallet } from "lucide-react";

interface PaydayConfig {
  payday: number;
  monthlySalary: number;
  startHour: string;
  endHour: string;
}

const DEFAULT_CFG: PaydayConfig = {
  payday: 15,
  monthlySalary: 15000,
  startHour: "09:30",
  endHour: "18:30",
};

const STORAGE_KEY = "wujie_app_payday_v1";

const HOLIDAYS = [
  { name: "元旦假期", month: 1, day: 1 },
  { name: "春节假期", month: 2, day: 17 },
  { name: "清明假期", month: 4, day: 5 },
  { name: "劳动节假期", month: 5, day: 1 },
  { name: "端午假期", month: 6, day: 19 },
  { name: "中秋假期", month: 9, day: 25 },
  { name: "国庆假期", month: 10, day: 1 },
];

function parseHm(hm: string): number {
  const [h, m] = hm.split(":").map(Number);
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}

function getDaysUntilPayday(now: Date, payday: number): number {
  const clamped = Math.max(1, Math.min(31, payday));
  const y = now.getFullYear();
  const m = now.getMonth();
  const todayStart = new Date(y, m, now.getDate());
  const thisMonthLastDay = new Date(y, m + 1, 0).getDate();
  let target = new Date(y, m, Math.min(clamped, thisMonthLastDay));
  if (target < todayStart) {
    const nextMonthLastDay = new Date(y, m + 2, 0).getDate();
    target = new Date(y, m + 1, Math.min(clamped, nextMonthLastDay));
  }
  return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
}

function getNextHoliday(now: Date): { name: string; days: number } {
  const y = now.getFullYear();
  const todayStart = new Date(y, now.getMonth(), now.getDate()).getTime();
  let best: { name: string; days: number } | null = null;
  for (const yearOffset of [0, 1]) {
    for (const h of HOLIDAYS) {
      const target = new Date(y + yearOffset, h.month - 1, h.day).getTime();
      const diff = Math.round((target - todayStart) / 86400000);
      if (diff >= 0 && (!best || diff < best.days)) {
        best = { name: h.name, days: diff };
      }
    }
  }
  return best ?? { name: "元旦假期", days: 0 };
}

export function PaydayApp() {
  const [cfg, setCfg] = useState<PaydayConfig>(DEFAULT_CFG);
  const [now, setNow] = useState<Date | null>(null);
  const [bossMode, setBossMode] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PaydayConfig>;
        setCfg((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!now) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {}
  }, [cfg, now]);

  const stats = useMemo(() => {
    const dailySalary = cfg.monthlySalary / 21.75;
    if (!now) {
      return {
        progressPct: 0,
        earnedToday: 0,
        dailySalary,
        countdownText: "--:--:--",
        daysToPayday: 0,
        nextHoliday: { name: "下个假期", days: 0 },
        daysToWeekend: 0,
      };
    }
    const startMin = parseHm(cfg.startHour);
    const endMin = Math.max(startMin + 60, parseHm(cfg.endHour));
    const currentSec =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
    const startSec = startMin * 60;
    const endSec = endMin * 60;
    const totalWorkSec = Math.max(3600, endSec - startSec);
    const elapsedSec = Math.max(0, Math.min(totalWorkSec, currentSec - startSec));
    const progress = elapsedSec / totalWorkSec;
    const earnedToday = dailySalary * progress;
    const remainSec = Math.max(0, Math.floor(endSec - currentSec));
    const rh = String(Math.floor(remainSec / 3600)).padStart(2, "0");
    const rm = String(Math.floor((remainSec % 3600) / 60)).padStart(2, "0");
    const rs = String(remainSec % 60).padStart(2, "0");
    const isOffWork = currentSec >= endSec;
    const isBeforeWork = currentSec < startSec;

    return {
      progressPct: Math.round(progress * 100),
      earnedToday,
      dailySalary,
      countdownText: isOffWork ? "已下班" : isBeforeWork ? "尚未开工" : `${rh}:${rm}:${rs}`,
      daysToPayday: getDaysUntilPayday(now, cfg.payday),
      nextHoliday: getNextHoliday(now),
      daysToWeekend: (() => {
        const d = now.getDay();
        if (d === 0 || d === 6) return 0;
        return 6 - d;
      })(),
    };
  }, [cfg, now]);

  if (bossMode) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-5 text-[#0F172A]">
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Q4 Sprint Telemetry
              </p>
              <h1 className="text-base font-bold">核心服务迭代进度看板</h1>
            </div>
            <button
              type="button"
              onClick={() => setBossMode(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5" />
              恢复视图
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-xs text-slate-500">当日任务完成度</div>
              <div className="mt-1 font-mono text-lg font-bold">{stats.progressPct}%</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-xs text-slate-500">距下个里程碑</div>
              <div className="mt-1 font-mono text-lg font-bold">{stats.daysToPayday} 天</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-xs text-slate-500">发布窗口</div>
              <div className="mt-1 font-mono text-lg font-bold">T-{stats.daysToWeekend}</div>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between rounded bg-slate-50 px-3 py-2">
              <span>API 网关 P99 延迟优化</span>
              <span className="font-mono text-emerald-600">已验证</span>
            </div>
            <div className="flex justify-between rounded bg-slate-50 px-3 py-2">
              <span>边缘节点缓存命中率巡检</span>
              <span className="font-mono text-indigo-600">进行中</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-4 text-[#0F172A] sm:p-6">
      <div className="mx-auto max-w-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
              <Wallet className="h-3 w-3" />
              纯本地实时计算 · 数据不上传
            </span>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight">发薪与放假实时看板</h1>
          </div>
          <button
            type="button"
            onClick={() => setBossMode(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <EyeOff className="h-3.5 w-3.5" />
            老板键
          </button>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-5 text-white shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>今日已入账（按 21.75 个工作日折算）</span>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px]">
              日薪 ¥{stats.dailySalary.toFixed(0)}
            </span>
          </div>
          <div className="mt-2 font-mono text-4xl font-bold tracking-tight text-cyan-300">
            ¥{stats.earnedToday.toFixed(2)}
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-300">
              <span>今日搬砖进度</span>
              <span className="font-mono font-semibold text-white">{stats.progressPct}%</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${stats.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <CalendarClock className="h-3.5 w-3.5 text-indigo-500" />
              距下班
            </div>
            <div className="mt-1.5 font-mono text-lg font-bold text-[#0F172A]">
              {stats.countdownText}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Wallet className="h-3.5 w-3.5 text-cyan-600" />
              距发薪日
            </div>
            <div className="mt-1.5 font-mono text-lg font-bold text-[#0F172A]">
              {!now ? "-- 天" : stats.daysToPayday === 0 ? "就是今天" : `${stats.daysToPayday} 天`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
              {stats.nextHoliday.name}
            </div>
            <div className="mt-1.5 font-mono text-lg font-bold text-[#0F172A]">
              {!now ? "-- 天" : stats.nextHoliday.days === 0 ? "放假中" : `${stats.nextHoliday.days} 天`}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700">自定义参数（自动保存在本机）</h2>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_CFG)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              重置
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <label className="block">
              <span className="text-slate-500">月薪参考（元）</span>
              <input
                type="number"
                min={1000}
                step={500}
                value={cfg.monthlySalary}
                onChange={(e) =>
                  setCfg((p) => ({ ...p, monthlySalary: Math.max(0, Number(e.target.value) || 0) }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-slate-500">每月发薪日（1-31）</span>
              <input
                type="number"
                min={1}
                max={31}
                value={cfg.payday}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    payday: Math.max(1, Math.min(31, Number(e.target.value) || 15)),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-slate-500">上班时间</span>
              <input
                type="time"
                value={cfg.startHour}
                onChange={(e) => setCfg((p) => ({ ...p, startHour: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-slate-500">下班时间</span>
              <input
                type="time"
                value={cfg.endHour}
                onChange={(e) => setCfg((p) => ({ ...p, endHour: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-semibold focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
