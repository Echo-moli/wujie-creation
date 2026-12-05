import { describe, expect, it } from "vitest";
import { sanitizeSensitiveText } from "@/lib/sanitize";

describe("sanitizeSensitiveText", () => {
  it("redacts API keys, tokens, Chinese phone numbers, emails, and private IPs", () => {
    const raw = [
      "我的密钥是 sk-1234567890abcdef1234567890",
      "手机号 13812345678，邮箱 test.user@qq.com",
      "内网地址 192.168.1.100 和 10.0.0.5",
      "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
    ].join("\n");

    const { sanitized, redactedCount } = sanitizeSensitiveText(raw);
    expect(redactedCount).toBe(6);
    expect(sanitized).not.toContain("sk-1234567890");
    expect(sanitized).not.toContain("13812345678");
    expect(sanitized).not.toContain("test.user@qq.com");
    expect(sanitized).not.toContain("192.168.1.100");
    expect(sanitized).toContain("[已脱敏密钥]");
    expect(sanitized).toContain("[已脱敏手机号]");
    expect(sanitized).toContain("[已脱敏邮箱]");
    expect(sanitized).toContain("[已脱敏内网IP]");
  });

  it("leaves normal Chinese prompt text untouched", () => {
    const raw = "请帮我用 Trae 做一个番茄钟网页，倒计时 25 分钟。";
    const { sanitized, redactedCount } = sanitizeSensitiveText(raw);
    expect(redactedCount).toBe(0);
    expect(sanitized).toBe(raw);
  });
});