# 无界造物 WUJIE（Boundless Creation）

面向 AI 编程创作者（Vibe Coders）的**轻资产作品上手体验与“可抄作业”的 Prompt 实战配方库**。

## 核心特性（Phase 1 MVP）

- **发现广场（首页）**：按**形态**（`Web 网页` / `微信小程序` / `移动 App` / `浏览器插件`）、**工具**（`Cursor` / `Lovable` / `Bolt.new` / `Claude Code` / `v0` / `Expo`）、**场景**（`效率工具` / `创意小游戏` / `高颜值 UI` / `AI 套壳实用派`）多维筛选，支持搜索与热门/最新排序。
- **作品详情页（左体验 + 右配方）**：
  - **Web / PWA / 云模拟器**：沙盒 `<iframe>` 试玩 + 顶部安全提示栏 + PC 宽屏 / 手机框切换 + 刷新 + 新窗口打开。
  - **微信小程序**：手机端一键复制 `#小程序://...` 并拉起微信（带 `visibilitychange` 切回引导），PC 端生成二维码扫码体验。
  - **移动 App**：PWA / 云模拟器 → 交互 Demo → iOS / TestFlight / Android / APK 分端下载自动高亮。
  - **结构化 Prompt 菜谱**：工具返佣标签、`{{变量}}` 填空式替换、分步折叠复制、`.cursorrules` / `CLAUDE.md` 规则文件复制与下载。

## 一键部署到 Vercel

1. 在 [Vercel](https://vercel.com/new) 导入仓库 `Echo-moli/wujie-creation`
2. 无需额外环境变量，直接点击 **Deploy** 即可上线。