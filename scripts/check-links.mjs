import fs from "node:fs";
import path from "node:path";

const worksFile = path.resolve(process.cwd(), "src/data/works.ts");
const outFile = path.resolve(process.cwd(), "src/data/health-report.json");
const source = fs.readFileSync(worksFile, "utf8");

const blockRegex = /slug:\s*"([^"]+)"[\s\S]*?links:\s*\{([\s\S]*?)\}/g;
const urlFieldRegex = /(liveUrl|demoUrl|iosUrl|androidUrl|storeUrl):\s*"([^"]+)"/g;
const wxRegex = /wxCommand:\s*"([^"]+)"/;
const tfFlagRegex = /isTestFlight:\s*true/;

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const TESTFLIGHT_EXPIRED_REGEX =
  /isn['’]t accepting any new testers|beta has expired|not available|beta is full|this beta isn't accepting/i;

async function fetchWithTimeout(url, method, userAgent) {
  return fetch(url, {
    method,
    redirect: "follow",
    signal: AbortSignal.timeout(8000),
    headers: {
      "User-Agent": userAgent,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
}

async function probeUrl(url, isTestFlight) {
  try {
    let res = await fetchWithTimeout(
      url,
      isTestFlight ? "GET" : "HEAD",
      isTestFlight ? BROWSER_UA : "WUJIE-LinkHealthBot/2.1",
    );

    if (!isTestFlight && (res.status === 403 || res.status === 405 || res.status === 406)) {
      res = await fetchWithTimeout(url, "GET", BROWSER_UA);
    }

    if (isTestFlight) {
      const html = await res.text();
      if (TESTFLIGHT_EXPIRED_REGEX.test(html)) {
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

function stripTimestamps(checks) {
  const normalized = {};
  for (const key of Object.keys(checks).sort()) {
    const entry = checks[key];
    normalized[key] = {
      status: entry.status,
      httpStatus: entry.httpStatus ?? null,
      testFlightWarning: Boolean(entry.testFlightWarning),
      note: entry.note ?? "",
    };
  }
  return JSON.stringify(normalized);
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
    urlFieldRegex.lastIndex = 0;
    let uMatch;
    while ((uMatch = urlFieldRegex.exec(linksBlock)) !== null) {
      urls.push({ key: uMatch[1], url: uMatch[2] });
    }

    if (urls.length > 0) {
      const results = [];
      for (const item of urls) {
        const probeAsTf = isTestFlight && item.key === "iosUrl";
        const r = await probeUrl(item.url, probeAsTf);
        results.push({ key: item.key, ...r });
      }

      const expired = results.find((r) => r.status === "expired");
      const degraded = results.find((r) => r.status === "degraded");

      if (expired) {
        checks[slug] = {
          status: "expired",
          httpStatus: expired.httpStatus,
          testFlightWarning: true,
          note: `${expired.key}: ${expired.note}`,
          checkedAt: now,
        };
      } else if (degraded) {
        checks[slug] = {
          status: "degraded",
          ...(degraded.httpStatus !== undefined ? { httpStatus: degraded.httpStatus } : {}),
          note: `${degraded.key}: ${degraded.note}`,
          checkedAt: now,
        };
      } else {
        const primary = results[0];
        checks[slug] = {
          status: "healthy",
          httpStatus: primary.httpStatus,
          note:
            results.length > 1
              ? `全部 ${results.length} 个链接可正常访问`
              : "链接可正常访问",
          checkedAt: now,
        };
      }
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

  let existingChecks = {};
  if (fs.existsSync(outFile)) {
    try {
      const prev = JSON.parse(fs.readFileSync(outFile, "utf8"));
      existingChecks = prev.checks || {};
    } catch {}
  }

  if (stripTimestamps(existingChecks) === stripTimestamps(checks)) {
    console.log(`Checked ${Object.keys(checks).length} works: no status changes detected.`);
    return;
  }

  const report = { generatedAt: now, checks };
  fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log(`Checked ${Object.keys(checks).length} works -> updated src/data/health-report.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});