import fs from 'node:fs/promises';
import path from 'node:path';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const GEMINI_API_VERSION = (process.env.GEMINI_API_VERSION || 'v1beta').trim();

const RSS_FEEDS = [
  'https://news.google.com/rss/search?q=Intel+INTC+OR+%22Intel+18A%22+OR+%22Intel+14A%22+when:7d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+EMIB+OR+PowerVia+OR+%22Xeon+6%22+AI+when:7d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=TSMC+N2+OR+CoWoS+Intel+Foundry+when:7d&hl=en-US&gl=US&ceid=US:en',
];

function decodeXmlEntities(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseRssItems(xml, maxItems = 12) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  for (const block of itemMatches) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);

    if (!titleMatch) continue;
    const pubDate = dateMatch ? new Date(dateMatch[1].trim()) : null;
    if (pubDate && !Number.isNaN(pubDate.getTime()) && pubDate.getTime() < sevenDaysAgo) {
      continue;
    }

    items.push({
      title: decodeXmlEntities(titleMatch[1]),
      link: linkMatch ? decodeXmlEntities(linkMatch[1]) : '',
      pubDate: pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate.toISOString().slice(0, 10) : 'TBD',
      source: sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'RSS',
    });

    if (items.length >= maxItems) break;
  }

  return items;
}

async function fetchRecentNews() {
  const seen = new Set();
  const collected = [];

  for (const url of RSS_FEEDS) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'INTC-Investor-Research-Bot/1.0' },
      });
      if (!res.ok) continue;
      const xml = await res.text();
      for (const item of parseRssItems(xml)) {
        const key = item.title.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        collected.push(item);
      }
    } catch (err) {
      console.warn(`Feed fetch skipped (${url}):`, err.message);
    }
  }

  return collected.slice(0, 25);
}

function formatDateIso(date) {
  return date.toISOString().slice(0, 10);
}

async function callGemini(prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/${GEMINI_API_VERSION}/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;

  console.log(`Calling Gemini API: version=${GEMINI_API_VERSION}, model=${GEMINI_MODEL}`);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 4096,
        },
      }),
    });
  } catch (networkErr) {
    throw new Error(
      `Gemini network request failed (model=${GEMINI_MODEL}, version=${GEMINI_API_VERSION}): ${networkErr.message}`,
    );
  }

  const rawBody = await response.text();
  if (!response.ok) {
    let detail = rawBody;
    try {
      const parsed = JSON.parse(rawBody);
      const apiCode = parsed?.error?.code ?? response.status;
      const apiStatus = parsed?.error?.status ?? 'UNKNOWN';
      const apiMessage = parsed?.error?.message ?? rawBody;
      detail = `[${apiCode} ${apiStatus}] ${apiMessage}`;
    } catch {
      // Keep rawBody as-is when response is not JSON
    }
    throw new Error(
      `Gemini API error (model=${GEMINI_MODEL}, version=${GEMINI_API_VERSION}, http=${response.status}): ${detail}`,
    );
  }

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch (parseErr) {
    throw new Error(
      `Gemini API returned invalid JSON (model=${GEMINI_MODEL}): ${parseErr.message} | raw=${rawBody.slice(0, 500)}`,
    );
  }

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  const text = parts
    .filter((p) => typeof p?.text === 'string' && !p.thought)
    .map((p) => p.text)
    .join('')
    .trim();

  if (!text) {
    const finishReason = candidate?.finishReason || 'UNKNOWN';
    const blockReason = data?.promptFeedback?.blockReason || 'NONE';
    throw new Error(
      `Gemini API returned empty content (model=${GEMINI_MODEL}, finishReason=${finishReason}, blockReason=${blockReason}).`,
    );
  }

  return text;
}

const SITE_URL = 'https://intc-investor.vercel.app';

async function updateSitemap(rootDir, slug, dateStr) {
  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
  const loc = `${SITE_URL}/articles/${slug}`;

  let sitemap;
  try {
    sitemap = await fs.readFile(sitemapPath, 'utf8');
  } catch (err) {
    console.warn(`Sitemap update skipped (unable to read ${sitemapPath}):`, err.message);
    return;
  }

  const escapedLoc = loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existingUrlRegex = new RegExp(
    `(<url>[\\s\\S]*?<loc>${escapedLoc}</loc>[\\s\\S]*?<lastmod>)[^<]*(</lastmod>[\\s\\S]*?</url>)`,
  );

  if (existingUrlRegex.test(sitemap)) {
    const updated = sitemap.replace(existingUrlRegex, `$1${dateStr}$2`);
    if (updated !== sitemap) {
      await fs.writeFile(sitemapPath, updated, 'utf8');
      console.log(`Updated lastmod in sitemap.xml for ${loc}`);
    } else {
      console.log(`Sitemap entry already up to date for ${loc}`);
    }
    return;
  }

  if (sitemap.includes(`<loc>${loc}</loc>`)) {
    console.log(`Sitemap already contains ${loc}`);
    return;
  }

  if (!sitemap.includes('</urlset>')) {
    throw new Error('public/sitemap.xml is missing closing </urlset> tag.');
  }

  const entry = [
    '  <url>',
    `    <loc>${loc}</loc>`,
    `    <lastmod>${dateStr}</lastmod>`,
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.7</priority>',
    '  </url>',
  ].join('\n');

  const updated = sitemap.replace('</urlset>', `${entry}\n</urlset>`);
  await fs.writeFile(sitemapPath, updated, 'utf8');
  console.log(`Added new weekly entry to sitemap.xml: ${loc}`);
}

async function main() {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  const rootDir = process.cwd();
  const editorialGuide = await fs.readFile(path.join(rootDir, 'EDITORIAL_GUIDE.md'), 'utf8');
  const newsItems = await fetchRecentNews();

  const today = new Date();
  const weekStart = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
  const dateStr = formatDateIso(today);
  const rangeStr = `${formatDateIso(weekStart)} to ${dateStr}`;

  const newsBlock =
    newsItems.length > 0
      ? newsItems
          .map((item, idx) => `${idx + 1}. [${item.pubDate}] (${item.source}) ${item.title} — ${item.link}`)
          .join('\n')
      : 'No verified RSS headlines collected in the past 7 days. Mark items as TBD where appropriate.';

  const prompt = `
You are an objective semiconductor equity research analyst writing the weekly INTC Research Brief.
Follow EDITORIAL_GUIDE.md strictly. Use a 2-step internal process: (1) Draft, (2) Fact-Check & Tone Review before returning ONLY the final Markdown file content.

--- EDITORIAL_GUIDE.md ---
${editorialGuide}
--- END GUIDE ---

Collected public RSS headlines (${rangeStr}):
${newsBlock}

Output requirements:
1. Return ONLY raw Markdown starting with YAML frontmatter enclosed by ---. Do NOT wrap output in triple backticks.
2. Exact YAML frontmatter fields:
id: weekly-${dateStr}
slug: weekly-research-brief-${dateStr}
category: Weekly Research Brief
title: "Weekly Research Brief: ${rangeStr}"
date: ${dateStr}
lastVerified: Initial Review (Filing Check Pending)
tone: third-person
tag: BRIEF
summary: "<one concise plain-English sentence under 20 words>"
keyConclusion: "<one sentence, objective third-person, no hype>"
keyMetric: "<one verified metric or event from headlines with [Official]/[Reported]/[Estimate] tag>"
keyRisk: "<one concrete risk or unverified item>"
whatChanged:
  - "<objective factual change vs. prior week, under 20 words, with [Official]/[Reported]/[Estimate]>"
  - "<second factual change if present>"
  - "<third factual change if present>"

3. Body sections in order (do NOT include a Key Insights section, footer disclaimer, Last Verified line, or Self-Audit Summary in the body—the site renders those separately):
## 1. Weekly Signal Table
(Markdown table with columns: Date | Topic | Headline / Development | Impact Area | Status)
Use ONLY [Official], [Reported], or [Estimate] tags. Do not invent numbers, dates, or customer names.

## 2. Foundry, Packaging & AI CPU Notes
(Short, objective third-person bullet points under 20 words per sentence. No AI clichés. No "will", "guaranteed", "inevitable", "buy", "sell", or price targets.)

## Watchpoints / Bear Case
(2-4 concrete checkpoints or verification gaps.)

## Sources & Verification
- List the collected RSS source names and publication dates.
- Do NOT mention "auto-generated", "AI", "Gemini", or "automation" anywhere in the output.
`;

  let markdown = await callGemini(prompt);
  // Strip accidental code fences or trailing Self-Audit blocks if the model included them
  markdown = markdown.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/, '').trim();
  markdown = markdown.replace(/\r?\n---\r?\n###\s*Self-Audit Summary[\s\S]*$/i, '').trim();

  if (!markdown.startsWith('---')) {
    throw new Error('Generated weekly output did not start with YAML frontmatter.');
  }

  const outputDir = path.join(rootDir, 'src', 'content', 'weekly');
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, `${dateStr}-weekly-summary.md`);

  await fs.writeFile(outputPath, `${markdown}\n`, 'utf8');
  console.log(`Saved Weekly Research Brief to ${outputPath} (${newsItems.length} RSS items processed).`);

  const slugMatch = markdown.match(/^slug:\s*['"]?([^'"\r\n]+)['"]?\s*$/m);
  const slug = slugMatch ? slugMatch[1].trim() : `weekly-research-brief-${dateStr}`;
  await updateSitemap(rootDir, slug, dateStr);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
