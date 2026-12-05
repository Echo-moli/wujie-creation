import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "用户协议与内容授权 — 无界造物 WUJIE",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="用户协议" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-16">
        <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            用户协议与内容授权说明
          </h1>
          <p className="mt-1.5 text-xs text-[var(--dim)]">最后更新：2026 年 12 月</p>

          <div className="mt-6 space-y-6 border-t border-[var(--border)] pt-6 text-sm leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[var(--text)]">1. 平台性质与第三方作品免责</h2>
              <p className="mt-1.5 text-[var(--dim)]">
                无界造物 WUJIE 仅提供 AI 作品展示入口与复现步骤分享，不托管任何第三方作者的程序代码或服务器。您在体验第三方网页、小程序或 App 时，请勿输入个人银行卡、敏感账号密码等隐私信息。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">2. 投稿原创与授权承诺</h2>
              <p className="mt-1.5 text-[var(--dim)]">
                投稿人应确保所提交的作品链接、截图、小程序码与提示词为本人原创，或已取得原作者明确授权。本站采用「先审后发」机制，严禁冒用他人署名或提交违法违规、欺诈及侵权内容。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">3. 配方共享协议（CC BY 4.0）</h2>
              <p className="mt-1.5 text-[var(--dim)]">
                除另有声明外，本站公开展示的文字步骤、提示词模板与规则文件均按 CC BY 4.0（署名 4.0 国际）协议开放，欢迎普通用户学习、改词与复现；如需公开转载，请保留原作者署名与本站来源。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">4. 侵权举报与下架通道</h2>
              <p className="mt-1.5 text-[var(--dim)]">
                如您发现站内收录的作品存在署名错误、链接失效或侵权问题，请通过仓库 Issue 或站长联系方式反馈，我们将在核实后第一时间下架处理。
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
