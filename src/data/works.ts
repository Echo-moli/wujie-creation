import type { WorkItem } from "@/types/work";

const SITE_ORIGIN = "https://wujie.coolmoli.online";

/**
 * 真实收录作品列表（先审后发，拒绝虚构作品与虚假数据）。
 * 以下为无界造物团队实测构建的首批可直接在线运行的网页工具，
 * 后续社区投稿审核通过后将继续追加到此列表或交由数据库仓储托管。
 */
export const WORKS: WorkItem[] = [
  {
    id: 1001,
    slug: "payday-countdown",
    title: "发薪与放假实时看板",
    summary:
      "纯本地实时计算今日收入进度、下班倒计时、发薪日与下一个法定节假日，内置一键「老板键」瞬间切换为季度研发报表。",
    type: "web",
    scene: "生活实用",
    tools: ["Trae"],
    model: "DeepSeek-V4-Pro",
    duration: "15 分钟",
    turns: 4,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:00:00.000Z",
    coverUrl: "/covers/payday-countdown.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/payday-countdown`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "所有薪资与作息参数仅存在浏览器 localStorage，零上传",
      "每秒跳动刷新当日收入金额与下班精确倒计时",
      "右上角一键切换「老板键」，秒变季度工程进度看板",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "搭建实时收入与倒计时看板结构",
        prompt:
          "用 React + Tailwind CSS 做一个「{{看板主题}}」单页应用：默认月薪 {{默认月薪}} 元、每月 {{发薪日}} 号发薪、工作时间 09:30-18:30。顶部展示今日已入账金额（每 250ms 刷新）和进度条，下方三张卡片显示距下班倒计时、距发薪日天数、距下一个中国法定节假日天数。所有配置自动保存在 localStorage，不发任何网络请求。",
        tip: "让模型显式处理闰月或 31 号发薪日的边界情况，避免 2 月份算错天数。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "加入一键「老板键」伪装视图",
        prompt:
          "在右上角加一个「老板键」按钮，点击后立刻把整个页面切换成极简浅灰风格的「Q4 核心服务迭代进度看板」，只保留完成度百分比和里程碑天数，再次点击可一键恢复原视图。",
      },
    ],
    ruleFiles: [
      {
        filename: ".traerules",
        label: "Trae 规则约束",
        content:
          "1. 纯前端 React 组件，不引入外部状态管理库。\n2. 所有数字均使用 font-mono 等宽字体防止跳动抖动。\n3. 严格兼容 340px 移动端与桌面双端布局。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:00:00.000Z",
      note: "本站托管，支持页内双端实时运行",
    },
  },
  {
    id: 1002,
    slug: "focus-noise-timer",
    title: "白噪音极简番茄钟",
    summary:
      "支持 25 分钟深度专注与短/长休息切换，用 Web Audio API 实时合成微雨声、山间风与纯白噪音，无需下载音频文件也能离线播放。",
    type: "web",
    scene: "效率工具",
    tools: ["Cursor / Grok Build"],
    model: "Kimi-K3",
    duration: "20 分钟",
    turns: 5,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:10:00.000Z",
    coverUrl: "/covers/focus-noise-timer.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/focus-noise-timer`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "零外部 MP3 依赖，浏览器原生 Web Audio 实时合成白/粉/棕噪音",
      "SVG 环形进度条 + 自定义专注任务 + 今日番茄数本地统计",
      "深空暗色护眼配色，开一个标签页放副屏即可使用",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "实现深色番茄钟与环形进度条",
        prompt:
          "做一个深空暗色主题的极简番茄钟网页，支持 {{专注时长}} 分钟专注、5 分钟短休、15 分钟长休三种模式。中央用 SVG 圆环显示剩余倒计时和进度，顶部可输入当前任务标题，并把今日完成的番茄数存到 localStorage。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "接入 Web Audio 实时环境音合成",
        prompt:
          "在计时器下方增加环境音控制区，包含「静音 / 微雨声 / 山间风 / 纯白噪」四个选项和音量滑块。不要加载外部音频文件，直接用浏览器 Web Audio API 生成粉红噪音和布朗噪音，并通过 BiquadFilter 滤波模拟 {{环境音效}} 质感，组件卸载时自动释放 AudioContext。",
        tip: "浏览器限制自动播放声音，必须绑定在用户点击音色按钮后创建或 resume AudioContext。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:10:00.000Z",
      note: "本站托管，支持页内双端实时运行",
    },
  },
  {
    id: 1003,
    slug: "xhs-card-studio",
    title: "封面卡片一键生成器",
    summary:
      "为小红书、即刻、公众号快速制作干净有质感的大字封面图。内置 6 套精选配色与 3:4 / 1:1 / 16:9 比例，浏览器内直接导出高清 PNG。",
    type: "web",
    scene: "高颜值 UI",
    tools: ["Claude Code"],
    model: "Claude Sonnet 5.5",
    duration: "25 分钟",
    turns: 6,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:20:00.000Z",
    coverUrl: "/covers/xhs-card-studio.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/xhs-card-studio`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "支持 3:4 小红书、1:1 方图与 16:9 横图三种高频社媒比例",
      "内置极简白、深空极光、弥散靛青、奶油暖纸等 6 套排版风格",
      "纯前端 HTML5 Canvas 渲染，支持中文自动换行并导出无水印高清 PNG",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "左侧实时预览 + 右侧表单编辑器",
        prompt:
          "写一个极简风格的社媒封面卡片生成器：左侧实时预览卡片效果，右侧可编辑顶部角标、支持换行的主标题、副标题和底部署名。默认比例设为 {{默认尺寸}}，并支持一键切换 3:4 / 1:1 / 16:9 以及 6 套 {{配色风格}} 主题。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "纯前端 Canvas 导出高分辨率 PNG",
        prompt:
          "不要依赖 html2canvas，直接用原生 Canvas 2D API 按 900x1200（或对应比例）重绘背景渐变、点阵网格、玻璃卡片、中文自动换行文字与强调色横条，点击「下载高清 PNG」触发本地图片下载。",
        tip: "原生 Canvas 绘制比 html2canvas 清晰得多，也不会出现字体错位或跨域报错。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:20:00.000Z",
      note: "本站托管，支持页内导出高清 PNG",
    },
  },
  {
    id: 1004,
    slug: "eat-today-wheel",
    title: "今天吃什么·物理转盘",
    summary:
      "专治选择困难症的轻量转盘小工具，内置打工人午饭、深夜宵夜、减脂轻食和聚餐硬菜预设，支持自定义增删选项和真实阻尼减速动画。",
    type: "web",
    scene: "创意小游戏",
    tools: ["豆包 MarsCode"],
    model: "GLM-5.3",
    duration: "18 分钟",
    turns: 4,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:30:00.000Z",
    coverUrl: "/covers/eat-today-wheel.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/eat-today-wheel`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "Canvas 高清 Retina 绘制转盘，搭配平滑三次缓出物理阻尼停顿",
      "预设 4 组高频用餐场景，也可回车秒加自定义餐厅或菜名",
      "手机与桌面自适应，发到微信群里直接点开就能摇号",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "Canvas 幸运转盘与物理缓动",
        prompt:
          "用 React + HTML5 Canvas 实现一个「{{菜品分类}}」决策转盘：根据当前选项数组均匀切分彩色扇区并绘制居中文字，点击按钮后使用 requestAnimationFrame 和 cubic-out 缓动旋转 5 到 9 圈，停下后精准计算顶部指针指向的选项并高亮展示结果。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "加入场景预设与自定义增删",
        prompt:
          "在顶部增加「打工人午饭 / 深夜宵夜 / 减脂轻食 / 聚餐硬菜」四套快捷预设，底部支持手动添加 {{自定义选项}} 或一键删除单个标签（至少保留 2 项）。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:30:00.000Z",
      note: "本站托管，支持页内双端实时运行",
    },
  },
  {
    id: 1005,
    slug: "breath-calm-space",
    title: "4-7-8 呼吸减压舱",
    summary:
      "内置 4-7-8 助眠、4-4-4-4 箱式专注与 5-5 稳心率三种呼吸节律，通过平滑缩放的弥散光环与柔和正弦提示音引导深呼吸放松。",
    type: "web",
    scene: "生活实用",
    tools: ["Antigravity"],
    model: "Gemini 4 Neon",
    duration: "12 分钟",
    turns: 3,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:40:00.000Z",
    coverUrl: "/covers/breath-calm-space.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/breath-calm-space`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "支持 4-7-8 助眠、箱式呼吸与 5-5 均匀呼吸三种科学节律",
      "双层弥散光环随吸气、屏息、呼气平滑呼吸伸缩",
      "阶段切换时提供柔和 Web Audio 正弦提示音，可一键静音",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "构建呼吸节律状态机与光环动效",
        prompt:
          "做一个极简静谧风格的呼吸练习网页，默认开启 {{呼吸节奏}} 模式（并支持切换箱式呼吸和 5-5 呼吸）。中央放一个随吸气放大、屏息保持、呼气收缩的双层弥散发光圆环，圆环中心同步显示当前动作文字和秒级倒计时，底部记录已完成轮数。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "加入可关闭的柔和换气提示音",
        prompt:
          "风格定位为 {{主题氛围}}，在每次吸气和呼气阶段切换时，用 Web Audio Oscillator 播放一段 0.6 秒的轻柔淡入淡出正弦波提示音，并提供静音开关。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:40:00.000Z",
      note: "本站托管，支持页内双端实时运行",
    },
  },
  {
    id: 1006,
    slug: "local-dev-toolbox",
    title: "零上传隐私开发工具箱",
    summary:
      "高频开发调试小工具合集：支持 JSON 格式化/压缩/一键生成 TypeScript 接口、Unix 时间戳互转、UTF-8 中文 Base64 与 URL 编解码，全程离线运行。",
    type: "web",
    scene: "效率工具",
    tools: ["通义灵码"],
    model: "Qwen3-Coder",
    duration: "22 分钟",
    turns: 5,
    author: "无界造物",
    authorHandle: "@wujie",
    likes: 0,
    bookmarks: 0,
    createdAt: "2026-12-06T08:50:00.000Z",
    coverUrl: "/covers/local-dev-toolbox.svg",
    badgeText: "直接试玩",
    links: {
      liveUrl: `${SITE_ORIGIN}/apps/local-dev-toolbox`,
      sourceUrl: "https://github.com/Echo-moli/wujie-creation",
    },
    highlights: [
      "数据 100% 留在浏览器内存中处理，贴入业务 JSON 无泄露风险",
      "一键将任意 JSON 推断并生成干净的 TypeScript interface 定义",
      "完整支持中文 UTF-8 的 Base64 / URL 编解码与秒/毫秒时间戳互转",
    ],
    promptSteps: [
      {
        step: 1,
        stage: "步骤 01",
        title: "三标签本地开发工具台",
        prompt:
          "做一个离线纯本地运行的开发工具箱，默认停留在 {{默认标签页}}，包含三个标签：1) JSON 格式化、压缩单行与语法错误提示；2) 实时 Unix 秒级时间戳和秒/毫秒转北京时间；3) 支持中文 UTF-8 的 Base64 与 URL 编解码。所有结果均支持一键复制。",
      },
      {
        step: 2,
        stage: "步骤 02",
        title: "增加 JSON 自动转 TypeScript 接口",
        prompt:
          "在 JSON 标签页增加「生成 TypeScript 接口」按钮，写一个轻量的纯函数递归推断对象与数组字段类型，输出可直接贴进项目的 interface 代码，并预留接入 {{扩展工具}} 的标签结构。",
      },
    ],
    health: {
      status: "healthy",
      httpStatus: 200,
      embeddable: true,
      checkedAt: "2026-12-06T08:50:00.000Z",
      note: "本站托管，纯本地离线运算",
    },
  },
];

export function getWorkBySlug(slug: string): WorkItem | undefined {
  return WORKS.find((w) => w.slug === slug);
}
