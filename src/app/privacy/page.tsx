import { SiteFooter, SubPageHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "隐私政策 — 无界造物 WUJIE",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubPageHeader badge="隐私政策" />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 pb-16">
        <article className="shadow-card rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">隐私政策</h1>
          <p className="mt-1.5 text-xs text-[var(--dim)]">更新日期：2026 年 12 月</p>

          <div className="mt-6 space-y-6 border-t border-[var(--border)] pt-6 text-sm leading-relaxed">
            <section>
              <h2 className="text-base font-bold text-[var(--text)]">
                1. 对话内容脱敏与不留存原则
              </h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                用户在「提交作品」页面粘贴的对话记录仅用于单次步骤整理。系统在调用接口整理前会自动识别并替换常见 API 密钥、访问令牌、手机号码、电子邮箱及内网 IP 地址；整理完成后，服务端不保存或持久化用户的原始对话文本。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">
                2. 浏览器本地存储说明
              </h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                用户的主题偏好、点赞记录、收藏列表及未提交的本地草稿均存储于当前设备浏览器的 LocalStorage 中，不会自动上传至远程服务器。清理浏览器缓存或更换设备后，上述本地数据将被重置。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">3. 第三方外部链接</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                本平台页面包含指向第三方作品及外部工具网站的链接。访问外部链接后将适用对应站点的隐私政策与服务条款，请妥善保护个人账号与数据安全。
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-[var(--text)]">4. 联系我们</h2>
              <p className="mt-1.5 text-[var(--text-secondary)]">
                如对本隐私政策有任何疑问、建议或数据相关诉求，请通过邮箱{" "}
                <a
                  href="mailto:wjm86179@gmail.com"
                  className="font-medium text-[var(--brand)] underline underline-offset-2"
                >
                  wjm86179@gmail.com
                </a>{" "}
                与我们联系。
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
