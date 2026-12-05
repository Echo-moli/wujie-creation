import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "隐私政策 — 无界造物 WUJIE",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="隐私政策" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-16">
        <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">隐私保护说明</h1>
          <p className="mt-1.5 text-xs text-[var(--dim)]">最后更新：2026 年 12 月</p>

          <div className="mt-6 space-y-6 border-t border-[var(--border)] pt-6 text-sm leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[var(--text)]">
                1. 聊天记录自动脱敏与不落盘原则
              </h2>
              <p className="mt-1.5 text-[var(--dim)]">
                您在「投稿工坊」粘贴的 AI 对话记录仅用于当次整理步骤卡片。系统会在调用大模型前自动识别并替换常见密钥（如 sk- 开头密钥、Token）、手机号、邮箱与内网 IP；整理完成后服务器不保存您的原始聊天记录。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">
                2. 浏览器本地存储（LocalStorage）
              </h2>
              <p className="mt-1.5 text-[var(--dim)]">
                当前阶段，您的点赞、收藏与未提交审核的个人草稿均仅保存在您当前设备的浏览器本地，不会上传至第三方服务器。清空浏览器缓存后这些本地记录将被清除。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">3. 第三方外链提示</h2>
              <p className="mt-1.5 text-[var(--dim)]">
                当您点击体验第三方作品或跳转至外部工具官网时，将适用对应第三方平台的隐私政策，请注意保护个人账号安全。
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
