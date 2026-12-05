# 无界造物 WUJIE v2.1 — 系统架构设计方案（纯国内演进版）

## 1. 架构原则
1. **面向国内普通人**：所有交互文案去技术黑话；AI 提炼默认走国内 OpenAI 兼容接口（DeepSeek / 通义千问 / 豆包 / 智谱 / Kimi），无 Key 时自动降级内置整理引擎。
2. **隐私优先**：`/api/extract-recipe` 在调用模型前通过 `src/lib/sanitize.ts` 强制清除 API Key、Token、手机号、邮箱与内网 IP，服务器不落盘用户原始聊天记录。
3. **纯国内可扩展仓储**：通过 `WorkRepository` 接口隔离数据源；当前为静态真实作品库 + 本地草稿预览（`/preview/draft`），后续可无缝切换至阿里云/腾讯云 Postgres + OSS/COS。
4. **外链可内嵌巡检**：`scripts/check-links.mjs` 每日检测外链可达性、TestFlight 有效期与 `X-Frame-Options` / CSP `frame-ancestors`，结果写入 `src/data/health-report.json`，前端据此避免白屏 iframe。