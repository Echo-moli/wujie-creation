# 无界造物 WUJIE v2.0 — 系统架构设计方案（Architecture Blueprint）

> 版本：v2.0（Zero-Ops Hybrid Repository + Edge AI Recipe Engine）
> 仓库：`Echo-moli/wujie-creation`

## 1. 架构设计原则与核心取舍

面向 Vibe Coding 创作者平台，传统“重服务器 + 自建沙箱容器 + 强依赖外部数据库”的方案会迅速拖垮个人/小团队的运维与算力成本；而纯静态 JSON 列表又无法承载社区投稿、AI 聊天记录提炼配方与死链巡检。

WUJIE v2.0 采用 **Zero-Ops Hybrid Repository + Edge AI（零运维混合仓储 + 边缘 AI 引擎）** 架构：

1. **极致轻资产（Zero Compute Hosting）**：作品运行完全托管在创作者自有部署（Vercel / Cloudflare Pages / 微信小程序 / App Store / TestFlight），平台仅通过安全沙盒 `<iframe>`、微信口令直达与分端下载完成体验承接。
2. **开箱即用，平滑演进（Adapter Pattern）**：通过 `WorkRepository` 抽象层解耦数据源——默认零配置运行（内置精选数据 + 自动化巡检健康报告 + 浏览器本地草稿即发即预览 + GitHub Issue/PR 社区入库），流量增长后可无缝切换到 Supabase PostgreSQL（已附带完整 SQL Migration 与 RLS 策略）。
3. **双模 AI 配方提炼（Dual-Mode Extractor）**：`/api/extract-recipe` 优先调用 `GEMINI_API_KEY`（Gemini 2.5 Flash JSON Mode）或 `OPENAI_API_KEY`；在无 API Key 环境下自动降级为确定性启发式 NLP 解析器，保证开箱 100% 可用。
4. **自动化运维闭环（GitOps Link Health）**：通过 GitHub Actions 每日定时巡检所有作品的在线链接与 TestFlight 过期状态，自动回写 `src/data/health-report.json`，在广场卡片与体验舞台实时展示健康状态。

## 2. 系统总体架构图

```mermaid
flowchart TB
    subgraph Client["客户端（Next.js 15 App Router + React 19 + Tailwind v4）"]
        Plaza["发现广场 /\n多维筛选 + 搜索 + 本地草稿合并"]
        Detail["详情页 /work/[slug]\n左: ExperienceStage | 右: PromptRecipePanel"]
        Studio["投稿工坊 /submit\nAI 一键提炼 + 结构化编辑"]
        Creator["创作者主页 /creator/[handle]"]
        Collections["我的收藏与草稿 /collections"]
    end

    subgraph EdgeAPI["Next.js Route Handlers（Edge / Node Runtime）"]
        ExtractAPI["POST /api/extract-recipe\n载荷校验 + 双模提炼引擎"]
        WorksAPI["GET/POST /api/works\n查询过滤 + 投稿结构校验"]
    end

    subgraph CoreLib["核心领域层（src/lib）"]
        Repo["WorkRepository Adapter\nStaticHybridRepository / LocalDrafts"]
        Extractor["RecipeExtractor\nGemini / OpenAI -> Heuristic Fallback"]
        Validator["Security & Schema Validator\nURL 协议白名单 + XSS 防护 + Slug 生成"]
    end

    subgraph DataAndOps["数据与自动化运维层"]
        Seed["src/data/works.ts\n精选作品库"]
        HealthJSON["src/data/health-report.json\n死链与 TestFlight 健康报告"]
        Supabase["Supabase PostgreSQL（Phase 3 可选）\nsupabase/migrations/001_initial_schema.sql"]
        GHA["GitHub Actions Cron\nscripts/check-links.mjs 每日巡检"]
        GHSubmit["GitHub Issue / PR 社区入库"]
    end

    Plaza --> Repo
    Detail --> Repo
    Creator --> Repo
    Collections --> Repo
    Studio --> ExtractAPI
    Studio --> WorksAPI
    Studio --> GHSubmit

    ExtractAPI --> Extractor
    WorksAPI --> Validator
    WorksAPI --> Repo

    Repo --> Seed
    Repo --> HealthJSON
    Repo -.平滑升级.-> Supabase
    GHA --> HealthJSON
```

## 3. 核心模块拆解

### 3.1 数据仓储抽象层（`src/lib/repository.ts`）
- 统一暴露 `listWorks()`、`getWorkBySlug(slug)`、`listWorksByAuthor(handle)`、`listCreators()`。
- 自动合并 `src/data/health-report.json`，为每条作品注入 `health` 状态（`healthy` / `degraded` / `expired` / `unknown`）。
- 浏览器端提供 `loadLocalDrafts()` / `saveLocalDraft()` / `deleteLocalDraft()`，让创作者在 `/submit` 投稿后无需等待审批即可在本地广场与 `/work/[slug]` 实时预览，同时支持一键导出 Markdown / JSON 或提交到 GitHub 审核入库。

### 3.2 双模 AI 聊天记录提炼引擎（`src/lib/recipe-extractor.ts`）
- **输入**：创作者从 Cursor / Claude Code / Lovable / Bolt.new 复制的原始杂乱对话记录（最多 40,000 字符）。
- **LLM 模式**：检测到 `GEMINI_API_KEY` 时调用 Gemini 2.5 Flash 结构化 JSON 输出；检测到 `OPENAI_API_KEY` 时调用 OpenAI Chat Completions JSON 模式。严格校验返回结构，异常时安全降级。
- **确定性启发式模式（Fallback）**：
  - 识别中英文多轮对话标记（`User:` / `Human:` / `我:` / `Prompt:` / `Step 1` / 分段）；
  - 过滤 AI 长篇解释，提取核心用户指令并归类为 2–5 个阶段（冷启动架构 → 颜值/交互调优 → 核心避坑纠偏 → 部署发布）；
  - 自动识别技术栈工具（`Cursor` / `Lovable` / `Bolt.new` / `Claude Code` / `v0` / `Expo`）、作品形态与场景；
  - 自动提取代码块中的 `.cursorrules` / `CLAUDE.md` 规则；
  - 若原始提示词不含 `{{变量}}`，自动将引号内主题词模板化为 `{{变量}}`。

### 3.3 安全模型（`src/lib/validation.ts` & `ExperienceStage.tsx`）
- **URL 协议白名单**：`isSafeHttpUrl()` 严格拒绝 `javascript:`、`data:`、`vbscript:` 等危险协议，仅允许 `http:` / `https:`。
- **iframe 最小权限沙盒**：`sandbox="allow-scripts allow-forms allow-popups allow-same-origin"` + 顶部第三方安全警示栏（禁止输入敏感密码）。
- **微信口令格式校验**：`isValidWxCommand()` 校验 `#小程序://...` 格式，防止异常跳转。
- **API 输入护栏**：限制请求体大小，避免超大文本导致内存或 Token 滥用。

### 3.4 死链与 TestFlight 过期巡检（`scripts/check-links.mjs`）
- 每日由 `.github/workflows/link-health.yml` 自动运行（支持手动 `workflow_dispatch` 触发）。
- 对所有作品的 `liveUrl` / `demoUrl` / `iosUrl` / `androidUrl` / `storeUrl` 发起带 8 秒超时的请求，识别 HTTP 4xx/5xx 错误及 TestFlight 页面过期文案（`This beta isn't accepting any new testers`）。
- 仅在巡检结果变化时自动提交更新 `src/data/health-report.json`。

## 4. 演进路线（Phase 1 → Phase 3）

| 阶段 | 核心能力 | 数据层 | 运维成本 |
| :--- | :--- | :--- | :--- |
| **Phase 1（已完成）** | 发现广场、左右分栏体验+配方、多维筛选、本地点赞收藏 | 静态 TS Seed | $0 |
| **Phase 2（当前 v2.0）** | `/submit` AI 提炼投稿工坊、`/creator/[handle]` 创作者页、`/collections` 收藏与草稿、Markdown 配方导出、死链巡检 Cron、Vitest 自动化测试 | 混合仓储（Seed + Health JSON + LocalDrafts + GitHub PR 入库） | $0 |
| **Phase 3（规模化）** | GitHub / 微信 OAuth 登录、云端点赞/收藏/评论、创作者高阶付费配方、微信小程序原生 URL Scheme | 切换 `SupabaseWorkRepository`（执行 `001_initial_schema.sql`） | 按量付费（Free Tier 起步） |