# 无界造物 WUJIE（Boundless Creation）v2.0

面向 AI 编程创作者（Vibe Coders）的**轻资产作品上手体验与“可抄作业”的 Prompt 实战配方库**。

> 架构设计文档见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)，产品需求文档见 [`docs/PRD.md`](docs/PRD.md)。

## v2.0 核心架构与能力

- **Zero-Ops Hybrid Repository（零运维混合仓储）**：通过 `src/lib/repository.ts` 抽象层整合精选数据、每日死链健康报告与浏览器本地草稿，开箱零数据库部署，同时内置 [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) 支持一键升级 Supabase PostgreSQL。
- **发现广场（`/`）**：按**形态** / **工具** / **场景**多维筛选 + 搜索 + 热门/最新排序 + 本地投稿草稿实时合流 + 异常链接提醒。
- **作品详情页（`/work/[slug]`）**：
  - **左侧体验舞台**：Web 沙盒 `<iframe>`（PC/手机框切换 + 安全提示栏）、微信小程序口令一键拉起 + `visibilitychange` 切回引导 + 二维码、App 分端下载自动高亮。
  - **右侧 Prompt 实战工作台**：工具返佣标签、`{{变量}}` 实时填空替换、一键复制/导出完整 Markdown 配方、`.cursorrules` / `CLAUDE.md` 规则文件复制与下载。
- **投稿工坊与双模 AI 提炼引擎（`/submit` + `POST /api/extract-recipe`）**：
  - 粘贴杂乱 Cursor / Claude Code / Lovable 对话记录一键提炼结构化配方。
  - 配置 `GEMINI_API_KEY`（Gemini 2.5 Flash）或 `OPENAI_API_KEY` 时启用大模型提炼；未配置 Key 时自动降级为内置启发式引擎，零配置可用。
  - 支持保存到本地广场立即预览，或一键生成结构化 JSON 提交 GitHub 审核入库。
- **创作者主页（`/creator/[handle]`）与收藏夹（`/collections`）**：查看创作者全部作品与工具栈，集中管理收藏配方与本地草稿。
- **自动化死链与 TestFlight 过期巡检**：GitHub Actions（`.github/workflows/link-health.yml`）每日自动运行 `scripts/check-links.mjs` 并更新 `src/data/health-report.json`。

## 质量保障与本地命令

```bash
npm install
npm run typecheck   # TypeScript 严格类型检查
npm test            # Vitest 单元与数据完整性测试
npm run build       # Next.js 15 生产构建
npm run check:links # 运行死链与 TestFlight 巡检
```

## 一键部署到 Vercel

1. 在 [Vercel](https://vercel.com/new) 导入仓库 `Echo-moli/wujie-creation`
2. 无需必填环境变量即可直接部署（可选配置 `GEMINI_API_KEY` 或 `OPENAI_API_KEY` 开启云端大模型配方提炼）。