import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "用户协议与内容授权 — 无界造物 WUJIE",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="用户协议" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-16">
        <article className="shadow-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            用户协议与内容授权说明
          </h1>
          <p className="mt-1.5 text-xs text-[var(--dim)]">更新日期：2026 年 12 月</p>

          <div className="mt-6 space-y-6 border-t border-[var(--border)] pt-6 text-sm leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[var(--text)]">1. 服务定位与第三方责任界定</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                无界造物 WUJIE 为 AI 应用作品索引与提示词配方共享平台，仅提供作品展示入口及公开复现步骤，不托管第三方作品的源代码、数据库或后端服务。访问第三方网页、小程序或客户端时，请审慎识别风险，切勿输入个人银行卡信息、账号密码或其他敏感数据。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">2. 原创声明与审核机制</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                提交者须保证所提交的作品链接、截图、小程序码及复现步骤均为本人原创，或已取得合法权利人的明确授权。本平台实行审核收录制，禁止提交冒用署名、侵权、违法违规或存在恶意行为的内容。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">3. 配方共享许可（CC BY 4.0）</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                除另有明确声明外，本平台公开展示的文字步骤、提示词模板及规则文件均遵循 CC BY 4.0（知识共享署名 4.0 国际许可协议）开放，允许用户在保留原作者署名与出处的前提下进行学习、改编与复现。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">4. 权利申诉与下架处理</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                如发现站内收录内容存在署名错误、链接失效或涉嫌侵犯合法权益的情形，请发送说明及权属证明至 <a href="mailto:wjm86179@gmail.com" className="font-medium text-[var(--brand)] underline underline-offset-2">wjm86179@gmail.com</a> 或通过项目 GitHub 仓库 Issue 反馈，本平台将在核实后及时处理或下架。
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
