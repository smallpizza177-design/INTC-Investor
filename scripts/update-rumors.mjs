import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const GEMINI_API_VERSION = (process.env.GEMINI_API_VERSION || 'v1beta').trim();
const MAX_STORED_ITEMS = 40;

const RSS_FEEDS = [
  'https://news.google.com/rss/search?q=Intel+(18A+OR+14A+OR+foundry+OR+EMIB)+(rumor+OR+reportedly+OR+report+OR+talks+OR+deal)+when:7d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+(INTC)+(customer+OR+Apple+OR+Nvidia+OR+Google+OR+Microsoft+OR+Amazon+OR+Broadcom)+(foundry+OR+EMIB+OR+packaging)+when:7d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+(INTC)+(merger+OR+acquisition+OR+spin-off+OR+joint+venture+OR+takeover)+when:7d&hl=en-US&gl=US&ceid=US:en',
];

function decodeXmlEntities(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeUrl(rawUrl) {
  if (!rawUrl) return '';
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = '';
    return parsed.toString().replace(/\/$/, '').toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function makeItemId(date, url, title) {
  const hash = crypto
    .createHash('sha1')
    .update(`${date}|${url}|${title}`)
    .digest('hex')
    .slice(0, 8);
  return `rumor-${date}-${hash}`;
}

function parseRssItems(xml, maxItems = 10) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  for (const block of itemMatches) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/);

    if (!titleMatch || !linkMatch) continue;
    const pubDate = dateMatch ? new Date(dateMatch[1].trim()) : null;
    if (pubDate && !Number.isNaN(pubDate.getTime()) && pubDate.getTime() < sevenDaysAgo) {
      continue;
    }

    const title = decodeXmlEntities(titleMatch[1]);
    const url = linkMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const date =
      pubDate && !Number.isNaN(pubDate.getTime())
        ? pubDate.toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
    const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'News RSS';
    const description = descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 280) : '';

    if (!/^https?:\/\//i.test(url)) continue;

    items.push({ date, source, title, description, url });
    if (items.length >= maxItems) break;
  }

  return items;
}

async function fetchRumorCandidates(existingUrls, existingTexts) {
  const seenUrls = new Set(existingUrls);
  const seenTitles = new Set(existingTexts);
  const candidates = [];

  for (const feedUrl of RSS_FEEDS) {
    try {
      const res = await fetch(feedUrl, {
        headers: { 'User-Agent': 'INTC-Investor-Research-Bot/1.0' },
      });
      if (!res.ok) {
        console.warn(`RSS feed skipped (${res.status}): ${feedUrl}`);
        continue;
      }
      const xml = await res.text();
      for (const item of parseRssItems(xml)) {
        const urlKey = normalizeUrl(item.url);
        const titleKey = normalizeText(item.title);
        if (!urlKey || seenUrls.has(urlKey) || (titleKey && seenTitles.has(titleKey))) {
          continue;
        }
        seenUrls.add(urlKey);
        if (titleKey) seenTitles.add(titleKey);
        candidates.push(item);
      }
    } catch (err) {
      console.warn(`RSS fetch error (${feedUrl}): ${err.message}`);
    }
  }

  return candidates.slice(0, 15);
}

async function callGeminiJson(prompt) {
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
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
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
      // Keep rawBody as-is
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
      `Gemini API returned invalid JSON wrapper (model=${GEMINI_MODEL}): ${parseErr.message}`,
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

  const cleaned = text.replace(/^```(?:json)?\r?\n/i, '').replace(/\r?\n```$/, '').trim();
  return JSON.parse(cleaned);
}

async function main() {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  const rumorsPath = path.join(process.cwd(), 'src', 'data', 'rumors.json');
  const existingRaw = await fs.readFile(rumorsPath, 'utf8');
  const existing = JSON.parse(existingRaw);

  if (!Array.isArray(existing)) {
    throw new Error('src/data/rumors.json must contain a JSON array.');
  }

  const existingUrls = new Set(existing.map((e) => normalizeUrl(e.url)).filter(Boolean));
  const existingTexts = new Set(existing.map((e) => normalizeText(e.claim)).filter(Boolean));

  const candidates = await fetchRumorCandidates(existingUrls, existingTexts);
  if (candidates.length === 0) {
    console.log('No new RSS candidates found. Leaving src/data/rumors.json unchanged.');
    return;
  }

  const allowedByUrl = new Map(candidates.map((c) => [normalizeUrl(c.url), c]));
  const itemsBlock = candidates
    .map(
      (item, idx) =>
        `${idx + 1}. date=${item.date} | source=${item.source} | title=${item.title} | snippet=${item.description || 'N/A'} | url=${item.url}`,
    )
    .join('\n');

  const prompt = `
You are an objective semiconductor research archivist filtering public RSS items for an unverified Intel (INTC) rumor and market chatter log.

Input RSS items (ONLY use facts explicitly stated in these items—do NOT fabricate claims, handles, numbers, or URLs):
${itemsBlock}

Instructions:
1. Select ONLY items that are relevant to Intel (INTC) foundry execution (18A, 18A-P, 14A), EMIB/advanced packaging, external foundry customers, supply-chain rumors, or M&A/spin-off reports. Skip generic stock-tip articles, earnings clickbait, or unrelated news.
2. Return a JSON array of objects (return [] if none qualify). Maximum 6 new items.
3. Each object MUST have these exact keys:
   - "date": exact YYYY-MM-DD from the input item
   - "source": outlet name from the input item; if an X handle (@account) is explicitly named in the input title/snippet, format as "X (@account)"
   - "claim": concise 1-to-2 sentence plain-English summary strictly grounded in the input item (use neutral wording like "reportedly" or "speculated"; never use hype, "guaranteed", "will", "buy", or "sell")
   - "status": always "Unverified"
   - "url": EXACT url copied verbatim from the input item
`;

  const parsed = await callGeminiJson(prompt);
  if (!Array.isArray(parsed)) {
    throw new Error('Expected Gemini JSON response to be an array.');
  }

  const additions = [];
  for (const raw of parsed) {
    const urlKey = normalizeUrl(raw?.url);
    const sourceItem = allowedByUrl.get(urlKey);
    if (!sourceItem) continue; // Strict anti-hallucination URL guardrail

    const claim = typeof raw?.claim === 'string' ? raw.claim.trim() : '';
    const source =
      typeof raw?.source === 'string' && raw.source.trim()
        ? raw.source.trim()
        : sourceItem.source;
    const claimKey = normalizeText(claim);

    if (!claim || existingUrls.has(urlKey) || (claimKey && existingTexts.has(claimKey))) {
      continue;
    }

    existingUrls.add(urlKey);
    if (claimKey) existingTexts.add(claimKey);

    additions.push({
      id: makeItemId(sourceItem.date, sourceItem.url, sourceItem.title),
      date: sourceItem.date,
      source,
      claim,
      status: 'Unverified',
      url: sourceItem.url,
    });
  }

  if (additions.length === 0) {
    console.log(
      `Processed ${candidates.length} RSS candidates; 0 qualified as new verified-URL rumor entries.`,
    );
    return;
  }

  const merged = [...additions, ...existing]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, MAX_STORED_ITEMS);

  await fs.writeFile(rumorsPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  console.log(`Added ${additions.length} new entries to src/data/rumors.json (total: ${merged.length}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
