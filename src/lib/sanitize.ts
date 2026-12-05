export interface SanitizeResult {
  sanitized: string;
  redactedCount: number;
}

const SENSITIVE_PATTERNS: { pattern: RegExp; replacement: string }[] = [
  { pattern: /\bsk-[a-zA-Z0-9_-]{16,}\b/g, replacement: "[已脱敏密钥]" },
  { pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g, replacement: "[已脱敏密钥]" },
  { pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, replacement: "[已脱敏Token]" },
  { pattern: /\bBearer\s+[A-Za-z0-9._-]{16,}\b/gi, replacement: "Bearer [已脱敏Token]" },
  { pattern: /(?<!\d)1[3-9]\d{9}(?!\d)/g, replacement: "[已脱敏手机号]" },
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: "[已脱敏邮箱]" },
  {
    pattern: /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g,
    replacement: "[已脱敏内网IP]",
  },
];

export function sanitizeSensitiveText(raw: string): SanitizeResult {
  let sanitized = raw;
  let redactedCount = 0;

  for (const { pattern, replacement } of SENSITIVE_PATTERNS) {
    sanitized = sanitized.replace(pattern, () => {
      redactedCount += 1;
      return replacement;
    });
  }

  return { sanitized, redactedCount };
}