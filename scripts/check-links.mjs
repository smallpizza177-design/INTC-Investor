import fs from 'node:fs/promises';
import path from 'node:path';

const TIMEOUT_MS = 10000;
const USER_AGENT =
  'Mozilla/5.0 (compatible; INTC-Investor-LinkCheck/1.0; +https://intc-investor.vercel.app)';

function extractFrontmatterUrl(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^(?:sourceUrl|url)\s*:\s*(.+)$/);
    if (!m) continue;
    const val = m[1].trim().replace(/^["']|["']$/g, '');
    if (/^https?:\/\//i.test(val)) return val;
  }
  return null;
}

async function collectUrls(rootDir) {
  const found = new Map(); // url -> Set<location>
  const record = (url, loc) => {
    if (!url || !/^https?:\/\//i.test(url)) return;
    if (!found.has(url)) found.set(url, new Set());
    found.get(url).add(loc);
  };

  // 1. Markdown articles & weekly briefs
  for (const relDir of ['src/content/articles', 'src/content/weekly']) {
    const dir = path.join(rootDir, relDir);
    let files = [];
    try {
      files = await fs.readdir(dir);
    } catch {
      continue;
    }
    for (const file of files.filter((f) => f.endsWith('.md'))) {
      const raw = await fs.readFile(path.join(dir, file), 'utf8');
      const fmUrl = extractFrontmatterUrl(raw);
      if (fmUrl) record(fmUrl, `${relDir}/${file}`);
    }
  }

  // 2. Rumors JSON
  try {
    const rumors = JSON.parse(
      await fs.readFile(path.join(rootDir, 'src/data/rumors.json'), 'utf8'),
    );
    if (Array.isArray(rumors)) {
      for (const item of rumors) {
        const href = item?.sourceUrl || item?.url;
        if (href) record(href.trim(), `src/data/rumors.json (${item.id || 'item'})`);
      }
    }
  } catch {
    // Optional
  }

  // 3. Quarterly JSON
  try {
    const reports = JSON.parse(
      await fs.readFile(path.join(rootDir, 'src/data/quarterly.json'), 'utf8'),
    );
    if (Array.isArray(reports)) {
      for (const rep of reports) {
        for (const src of rep?.sources || []) {
          const href = src?.sourceUrl || src?.url;
          if (href) record(href.trim(), `src/data/quarterly.json (${rep.id || 'report'})`);
        }
      }
    }
  } catch {
    // Optional
  }

  return found;
}

async function fetchWithTimeout(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkUrl(url) {
  try {
    let res = await fetchWithTimeout(url, 'HEAD');
    // Some publishers reject HEAD; retry with GET
    if (res.status === 405 || res.status === 501 || res.status === 400) {
      res = await fetchWithTimeout(url, 'GET');
    }

    const status = res.status;
    if (status === 404 || status === 410) {
      return { level: 'broken', status, detail: `HTTP ${status}` };
    }
    if (status === 403 || status === 429) {
      return {
        level: 'warn',
        status,
        detail: `HTTP ${status} (possible bot block / rate limit)`,
      };
    }
    if (status >= 200 && status < 400) {
      return { level: 'ok', status, detail: `HTTP ${status}` };
    }
    return { level: 'warn', status, detail: `HTTP ${status}` };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? `Timeout (>${TIMEOUT_MS / 1000}s)` : err.message;
    return { level: 'broken', status: 0, detail: `Network error: ${reason}` };
  }
}

async function main() {
  const rootDir = process.cwd();
  const urlMap = await collectUrls(rootDir);

  if (urlMap.size === 0) {
    console.log('No sourceUrl/url entries found to check.');
    return;
  }

  console.log(`Checking ${urlMap.size} unique source URLs...\n`);

  const ok = [];
  const warn = [];
  const broken = [];

  for (const [url, locations] of urlMap.entries()) {
    const res = await checkUrl(url);
    const locText = Array.from(locations).join(', ');
    if (res.level === 'ok') {
      ok.push({ url, res, locText });
      console.log(`[OK]     ${res.detail.padEnd(10)} ${url}`);
    } else if (res.level === 'warn') {
      warn.push({ url, res, locText });
      console.warn(`[WARN]   ${res.detail} — ${url} (${locText})`);
    } else {
      broken.push({ url, res, locText });
      console.error(`[BROKEN] ${res.detail} — ${url} (${locText})`);
    }
  }

  console.log(`\nSummary: ${ok.length} ok, ${warn.length} warn, ${broken.length} broken.`);
  if (broken.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
