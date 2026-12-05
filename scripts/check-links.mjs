import fs from "node:fs";
import path from "node:path";

const worksFile = path.resolve(process.cwd(), "src/data/works.ts");
const outFile = path.resolve(process.cwd(), "src/data/health-report.json");
const source = fs.readFileSync(worksFile, "utf8");

const blockRegex = /slug:\s*"([^"]+)"[\s\S]*?links:\s*\{([\s\S]*?)\}/g;
const urlFieldRegex = /(liveUrl|demoUrl|iosUrl|androidUrl|storeUrl):\s*"([^"]+)"/g;
const wxRegex = /wxCommand:\s*"([^"]+)"/;
const tfFlagRegex = /isTestFlight:\s*true/;

async function probeUrl(url, isTestFlight) {
  try {
    const res = await fetch(url, {
      method: isTestFlight ? "GET" : "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "WUJIE-LinkHealthBot/2.0" },
    });

    if (isTestFlight) {
      const html = await res.text();
      if (/isn['’]t accepting any new testers|beta has expired|not available/i.test(html)) {
        return {
          status: "expired",
          httpStatus: res.status,
          testFlightWarning: true,
          note: "检测到 TestFlight 名额已满或已过期",
        };
      }
    }

    if (res.status >= 200 && res.status < 400) {
      return { status: "healthy", httpStatus: res.status, note: "链接可正常访问" };
    }
    return {
      status: "degraded",
      httpStatus: res.status,
      note: `HTTP ${res.status} 响应异常`,
    };
  } catch (err) {
    return {
      status: "degraded",
      note: `请求失败: ${err instanceof Error ? err.message : "timeout"}`,
    };
  }
}

async function main() {
  const checks = {};
  const now = new Date().toISOString();

  let match;
  while ((match = blockRegex.exec(source)) !== null) {
    const slug = match[1];
    const linksBlock = match[2];
    const isTestFlight = tfFlagRegex.test(linksBlock);
    const urls = [];
    let uMatch;
    while ((uMatch = urlFieldRegex.exec(linksBlock)) !== null) {
      urls.push({ key: uMatch[1], url: uMatch[2] });
    }

    if (urls.length > 0) {
      const primary = urls[0];
      const result = await probeUrl(primary.url, isTestFlight && primary.key === "iosUrl");
      checks[slug] = { ...result, checkedAt: now };
    } else if (wxRegex.test(linksBlock)) {
      const cmd = linksBlock.match(wxRegex)?.[1] || "";
      const valid = /^#小程序:\/\/[^\s]{2,}$/.test(cmd);
      checks[slug] = {
        status: valid ? "healthy" : "degraded",
        checkedAt: now,
        note: valid ? "微信小程序口令格式有效" : "微信小程序口令格式异常",
      };
    }
  }

  const report = { generatedAt: now, checks };
  fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log(`Checked ${Object.keys(checks).length} works -> src/data/health-report.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});