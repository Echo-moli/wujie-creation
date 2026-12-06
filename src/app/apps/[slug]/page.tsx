import type { ComponentType } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BreathSpaceApp } from "@/components/apps/BreathSpaceApp";
import { CardStudioApp } from "@/components/apps/CardStudioApp";
import { DevToolboxApp } from "@/components/apps/DevToolboxApp";
import { EatWheelApp } from "@/components/apps/EatWheelApp";
import { FocusNoiseApp } from "@/components/apps/FocusNoiseApp";
import { PaydayApp } from "@/components/apps/PaydayApp";

const APPS: Record<string, { title: string; desc: string; Component: ComponentType }> = {
  "payday-countdown": {
    title: "发薪与放假实时看板 — 无界造物在线应用",
    desc: "纯本地实时计算今日收入进度、下班倒计时、发薪日与下一个法定节假日，内置一键老板键伪装模式。",
    Component: PaydayApp,
  },
  "focus-noise-timer": {
    title: "白噪音极简番茄钟 — 无界造物在线应用",
    desc: "支持 25/5/15 分钟切换，使用 Web Audio API 实时合成微雨声、山间风与白噪音，免音频加载离线即用。",
    Component: FocusNoiseApp,
  },
  "xhs-card-studio": {
    title: "封面卡片一键生成器 — 无界造物在线应用",
    desc: "支持 3:4 小红书、1:1 方图与 16:9 横图比例，6 套高颜值配色模板，浏览器内直接导出高清 PNG。",
    Component: CardStudioApp,
  },
  "eat-today-wheel": {
    title: "今天吃什么·物理转盘 — 无界造物在线应用",
    desc: "内置打工人午饭、深夜宵夜、减脂轻食与聚餐预设，支持自定义菜品与真实阻尼物理旋转。",
    Component: EatWheelApp,
  },
  "breath-calm-space": {
    title: "4-7-8 呼吸减压舱 — 无界造物在线应用",
    desc: "提供 4-7-8 助眠、4-4-4-4 箱式专注与 5-5 稳心率三种呼吸节律，搭配柔和呼吸引导光环与轻提示音。",
    Component: BreathSpaceApp,
  },
  "local-dev-toolbox": {
    title: "零上传隐私开发工具箱 — 无界造物在线应用",
    desc: "纯浏览器本地运行的 JSON 格式化与 TypeScript 接口生成、时间戳互转与 Base64/URL 编解码工具。",
    Component: DevToolboxApp,
  },
};

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return Object.keys(APPS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const app = APPS[slug];
  if (!app) return { title: "应用不存在 — 无界造物 WUJIE" };
  return {
    title: app.title,
    description: app.desc,
  };
}

export default async function MiniAppPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = APPS[slug];
  if (!entry) notFound();
  const AppComp = entry.Component;
  return <AppComp />;
}
