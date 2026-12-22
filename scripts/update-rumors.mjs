import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const GEMINI_API_VERSION = (process.env.GEMINI_API_VERSION || 'v1beta').trim();
const ENABLE_GROUNDING = process.env.ENABLE_GROUNDING === 'true';
const FALLBACK_MODELS = Array.from(
  new Set([
    GEMINI_MODEL,
    'gemini-3.1-flash-lite',
    'gemini-3.6-flash',
    'gemini-2.5-flash-lite',
  ]),
);
const MAX_RETRIES_PER_MODEL = 3;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const MAX_STORED_ITEMS = 40;
const LOOKBACK_HOURS = 72;

const RSS_FEEDS = [
  'https://news.google.com/rss/search?q=Intel+(INTC)+(China+OR+export+OR+%22AI+chip%22+OR+%22Crescent+Island%22+OR+ByteDance+OR+Alibaba+OR+Tencent)+when:3d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+(18A+OR+14A+OR+foundry+OR+EMIB+OR+packaging)+when:3d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+(INTC)+(rumor+OR+reportedly+OR+exclusive+OR+talks+OR+deal+OR+commitments+OR+merger+OR+acquisition)+when:3d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=Intel+(INTC)+(customer+OR+Apple+OR+Nvidia+OR+Google+OR+Microsoft+OR+Amazon+OR+Broadcom)+when:3d&hl=en-US&gl=US&ceid=US:en',
];

const STOPWORDS = new Set([
  'intel',
  'intc',
  'corporation',
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'over',
  'after',
  'amid',
  'about',
  'more',
  'than',
  'new',
  'its',
  'are',
  'has',
  'have',
  'was',
  'were',
  'will',
  'may',
  'can',
  'reported',
  'reportedly',
  'reports',
  'report',
  'says',
  'said',
  'notes',
  'according',
  'source',
  'sources',
  'reuters',
  'stock',
  'shares',
  'chip',
  'chips',
  'nasdaq',
  'news',
  'market',
]);

function decodeXmlEntities(text) {
  return (text || '')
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

function extractKeywords(text) {
  const words = normalizeText(text).split(/\s+/);
  return new Set(words.filter((w) => w.length >= 3 && !STOPWORDS.has(w)));
}

function isNearDuplicate(textA, textB) {
  const tokensA = extractKeywords(textA);
  const tokensB = extractKeywords(textB);
  if (tokensA.size < 3 || tokensB.size < 3) return false;

  let overlap = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) overlap++;
  }

  const minSize = Math.min(tokensA.size, tokensB.size);
  const unionSize = tokensA.size + tokensB.size - overlap;
  const containment = overlap / minSize;
  const jaccard = overlap / unionSize;

  return containment >= 0.7 || jaccard >= 0.5;
}

function makeItemId(date, url, seed) {
  const hash = crypto
    .createHash('sha1')
    .update(`${date}|${url}|${seed}`)
    .digest('hex')
    .slice(0, 8);
  return `rumor-${date}-${hash}`;
}

function parseRssItems(xml, maxItems = 12) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const cutoffMs = Date.now() - LOOKBACK_HOURS * 60 * 60 * 1000;

  for (const block of itemMatches) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/);

    if (!titleMatch || !linkMatch) continue;
    const pubDate = dateMatch ? new Date(dateMatch[1].trim()) : null;
    if (pubDate && !Number.isNaN(pubDate.getTime()) && pubDate.getTime() < cutoffMs) {
      continue;
    }

    const title = decodeXmlEntities(titleMatch[1]);
    const url = linkMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const timestamp =
      pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate.getTime() : Date.now();
    const date = new Date(timestamp).toISOString().slice(0, 10);
    const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'News RSS';
    const description = descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 280) : '';

    if (!/^https?:\/\//i.test(url)) continue;

    items.push({ date, timestamp, source, title, description, url });
  }

  // Always sort newest-first so breaking items aren't crowded out by older relevance matches
  return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, maxItems);
}

async function fetchRumorCandidates(existingUrls, existingTexts) {
  const seenUrls = new Set(existingUrls);
  const collected = [];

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
        if (!urlKey || seenUrls.has(urlKey)) continue;

        const dupExisting = existingTexts.some((t) => isNearDuplicate(item.title, t));
        const dupBatch = collected.some((c) => isNearDuplicate(item.title, c.title));
        if (dupExisting || dupBatch) continue;

        seenUrls.add(urlKey);
        collected.push(item);
      }
    } catch (err) {
      console.warn(`RSS fetch error (${feedUrl}): ${err.message}`);
    }
  }

  return collected.sort((a, b) => b.timestamp - a.timestamp).slice(0, 18);
}

function extractJsonArray(rawText) {
  const cleaned = rawText
    .replace(/^```(?:json)?\r?\n/i, '')
    .replace(/\r?\n```$/, '')
    .trim();

  try {
    const direct = JSON.parse(cleaned);
    if (Array.isArray(direct)) return direct;
  } catch {
    // Fallback: extract first JSON array block from grounded text response
  }

  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start !== -1 && end > start) {
    const sliced = cleaned.slice(start, end + 1);
    const parsed = JSON.parse(sliced);
    if (Array.isArray(parsed)) return parsed;
  }

  throw new Error('Could not parse a JSON array from Gemini response.');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGemini({ prompt, useGrounding, model = GEMINI_MODEL }) {
  const endpoint = `https://generativelanguage.googleapis.com/${GEMINI_API_VERSION}/models/${encodeURIComponent(model)}:generateContent`;

  console.log(
    `Calling Gemini API: version=${GEMINI_API_VERSION}, model=${model}, grounding=${useGrounding}`,
  );

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: 2048,
      ...(useGrounding ? {} : { responseMimeType: 'application/json' }),
    },
    ...(useGrounding ? { tools: [{ google_search: {} }] } : {}),
  };

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify(payload),
    });
  } catch (networkErr) {
    const err = new Error(
      `Gemini network request failed (model=${model}, version=${GEMINI_API_VERSION}): ${networkErr.message}`,
    );
    err.retryable = true;
    throw err;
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
    const err = new Error(
      `Gemini API error (model=${model}, version=${GEMINI_API_VERSION}, grounding=${useGrounding}, http=${response.status}): ${detail}`,
    );
    err.status = response.status;
    err.retryable = RETRYABLE_STATUSES.has(response.status);
    throw err;
  }

  const data = JSON.parse(rawBody);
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
      `Gemini API returned empty content (model=${model}, grounding=${useGrounding}, finishReason=${finishReason}, blockReason=${blockReason}).`,
    );
  }

  const groundingChunks = candidate?.groundingMetadata?.groundingChunks || [];
  const groundedUrls = new Map();
  for (const chunk of groundingChunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (typeof uri === 'string' && /^https?:\/\//i.test(uri)) {
      groundedUrls.set(normalizeUrl(uri), {
        url: uri.trim(),
        source: typeof title === 'string' && title.trim() ? title.trim() : 'Web Report',
      });
    }
  }

  const items = extractJsonArray(text);
  return { items, groundedUrls, model };
}

async function callGeminiWithRetry({ prompt, useGrounding }) {
  let lastError;

  for (const model of FALLBACK_MODELS) {
    for (let attempt = 1; attempt <= MAX_RETRIES_PER_MODEL; attempt++) {
      try {
        return await callGemini({ prompt, useGrounding, model });
      } catch (err) {
        lastError = err;
        const canRetry = Boolean(err.retryable) && attempt < MAX_RETRIES_PER_MODEL;
        if (canRetry) {
          const delayMs = 2000 * 2 ** (attempt - 1);
          console.warn(
            `Transient error on ${model} (attempt ${attempt}/${MAX_RETRIES_PER_MODEL}): ${err.message}. Retrying in ${delayMs / 1000}s...`,
          );
          await sleep(delayMs);
          continue;
        }
        console.warn(`Model ${model} failed (attempt ${attempt}/${MAX_RETRIES_PER_MODEL}): ${err.message}`);
        break;
      }
    }
  }

  throw lastError || new Error('All Gemini models failed.');
}

async function main() {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  const now = new Date();
  const todayIso = now.toISOString();
  const todayDate = todayIso.slice(0, 10);
  const cutoffDate = new Date(now.getTime() - LOOKBACK_HOURS * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const rumorsPath = path.join(process.cwd(), 'src', 'data', 'rumors.json');
  const existing = JSON.parse(await fs.readFile(rumorsPath, 'utf8'));

  if (!Array.isArray(existing)) {
    throw new Error('src/data/rumors.json must contain a JSON array.');
  }

  const existingUrls = new Set(existing.map((e) => normalizeUrl(e.url)).filter(Boolean));
  const existingTexts = existing.map((e) => e.claim || '').filter(Boolean);

  const candidates = await fetchRumorCandidates(existingUrls, existingTexts);
  console.log(
    `Fetched ${candidates.length} fresh RSS candidates from the past ${LOOKBACK_HOURS}h (${cutoffDate} to ${todayDate}).`,
  );

  const allowedByUrl = new Map(candidates.map((c) => [normalizeUrl(c.url), c]));
  const itemsBlock =
    candidates.length > 0
      ? candidates
          .map(
            (item, idx) =>
              `${idx + 1}. date=${item.date} | source=${item.source} | title=${item.title} | snippet=${item.description || 'N/A'} | url=${item.url}`,
          )
          .join('\n')
      : 'No fresh RSS candidates matched.';

  const prompt = `
Current UTC timestamp: ${todayIso}
Target window: ONLY the latest ${LOOKBACK_HOURS} hours (${cutoffDate} through ${todayDate}).

You are an objective semiconductor research archivist updating an unverified Intel (INTC) market chatter & rumor log.

First, use Google Search (when available) to verify whether there are breaking Intel (INTC) news reports or rumors from the past 24-72 hours involving:
- China AI chip commitments, export controls, or shipments (e.g., ByteDance, Alibaba, Tencent, Crescent Island)
- Foundry execution (18A, 18A-P, 14A), EMIB / advanced packaging, external foundry customers
- M&A, spin-offs, supply-chain rumors, or executive/board developments

You also have these fresh RSS candidates collected for ${cutoffDate} to ${todayDate}:
${itemsBlock}

Existing logged claims (SKIP duplicates or reworded coverage of the same event):
${existingTexts.slice(0, 15).map((t) => `- ${t}`).join('\n')}

Output rules:
1. Return ONLY a raw JSON array of objects (no markdown fences, no commentary outside JSON). Maximum 6 new items. Return [] if nothing new qualifies.
2. Only include events dated between ${cutoffDate} and ${todayDate}. Prefer the newest breaking items first.
3. Each object MUST have these exact keys:
   - "date": "YYYY-MM-DD" (must be verified from the source)
   - "source": outlet name (if an X handle @account is explicitly named in the source, format as "X (@account)")
   - "claim": concise 1-to-2 sentence plain-English summary strictly grounded in the source (neutral wording: "reportedly", "committed", "speculated"; no hype, "guaranteed", "will", "buy", or "sell")
   - "status": always "Unverified"
   - "url": exact source URL from Google Search results or the RSS list above
`;

  let result;
  if (ENABLE_GROUNDING) {
    try {
      result = await callGeminiWithRetry({ prompt, useGrounding: true });
      console.log(
        `Grounded search succeeded via ${result.model} (${result.groundedUrls.size} web source URLs).`,
      );
    } catch (err) {
      console.warn(
        `Google Search Grounding failed; falling back to RSS-only mode. Reason: ${err.message}`,
      );
      if (candidates.length === 0) {
        console.log('No RSS candidates available for fallback. Exiting cleanly.');
        return;
      }
      try {
        result = await callGeminiWithRetry({ prompt, useGrounding: false });
        console.log(`RSS-only fallback succeeded via ${result.model}.`);
      } catch (fallbackErr) {
        console.warn(
          `All Gemini models unavailable; keeping existing src/data/rumors.json unchanged. Reason: ${fallbackErr.message}`,
        );
        return;
      }
    }
  } else {
    if (candidates.length === 0) {
      console.log('No fresh RSS candidates found. Leaving src/data/rumors.json unchanged.');
      return;
    }
    try {
      result = await callGeminiWithRetry({ prompt, useGrounding: false });
      console.log(`RSS-only summarization succeeded via ${result.model}.`);
    } catch (err) {
      console.warn(
        `All Gemini models unavailable; keeping existing src/data/rumors.json unchanged. Reason: ${err.message}`,
      );
      return;
    }
  }

  for (const [key, value] of result.groundedUrls.entries()) {
    if (!allowedByUrl.has(key)) {
      allowedByUrl.set(key, {
        date: todayDate,
        source: value.source,
        title: value.source,
        url: value.url,
      });
    }
  }

  const additions = [];
  for (const raw of result.items) {
    const rawUrl = typeof raw?.url === 'string' ? raw.url.trim() : '';
    const urlKey = normalizeUrl(rawUrl);
    const sourceItem = allowedByUrl.get(urlKey);
    if (!sourceItem) continue; // Strict anti-hallucination URL guardrail

    const claim = typeof raw?.claim === 'string' ? raw.claim.trim() : '';
    const source =
      typeof raw?.source === 'string' && raw.source.trim()
        ? raw.source.trim()
        : sourceItem.source;
    const itemDate = /^\d{4}-\d{2}-\d{2}$/.test(raw?.date || '')
      ? raw.date
      : sourceItem.date;

    if (!claim || itemDate < cutoffDate || existingUrls.has(urlKey)) continue;

    const dupExisting = existingTexts.some((t) => isNearDuplicate(claim, t));
    const dupAdded = additions.some((a) => isNearDuplicate(claim, a.claim));
    if (dupExisting || dupAdded) continue;

    existingUrls.add(urlKey);
    existingTexts.push(claim);

    additions.push({
      id: makeItemId(itemDate, sourceItem.url, claim),
      date: itemDate,
      source,
      claim,
      status: 'Unverified',
      url: sourceItem.url,
    });
  }

  if (additions.length === 0) {
    console.log(
      `Processed ${candidates.length} RSS candidates (grounding URLs: ${result.groundedUrls.size}); 0 new unique entries qualified.`,
    );
    return;
  }

  const merged = [...additions, ...existing]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, MAX_STORED_ITEMS);

  await fs.writeFile(rumorsPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
  console.log(
    `Added ${additions.length} new entries to src/data/rumors.json (total: ${merged.length}).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
