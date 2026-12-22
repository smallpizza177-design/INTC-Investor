import fs from 'node:fs/promises';
import path from 'node:path';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const GEMINI_API_VERSION = (process.env.GEMINI_API_VERSION || 'v1beta').trim();

const RSS_SOURCES = [
  {
    name: 'Google News — Earnings & Guidance',
    url: 'https://news.google.com/rss/search?q=Intel+(INTC)+(earnings+results+OR+quarterly+results)+(revenue+EPS+guidance)+when:14d&hl=en-US&gl=US&ceid=US:en',
    kind: 'rss',
  },
  {
    name: 'Google News — Earnings Call & Foundry',
    url: 'https://news.google.com/rss/search?q=Intel+(INTC)+("earnings+call"+OR+transcript)+(18A+OR+14A+OR+foundry+OR+DCAI)+when:14d&hl=en-US&gl=US&ceid=US:en',
    kind: 'rss',
  },
  {
    name: 'SEC EDGAR — Intel 8-K Filings',
    url: 'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000050863&type=8-K&owner=exclude&count=8&output=atom',
    kind: 'atom',
  },
];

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

function parseRssItems(xml, fallbackOutlet, maxItems = 10) {
  const items = [];
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const fourteenDaysAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;

  for (const block of blocks) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/);

    if (!titleMatch || !linkMatch) continue;
    const pubDate = dateMatch ? new Date(dateMatch[1].trim()) : null;
    if (pubDate && !Number.isNaN(pubDate.getTime()) && pubDate.getTime() < fourteenDaysAgo) {
      continue;
    }

    const title = decodeXmlEntities(titleMatch[1]);
    const url = linkMatch[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const date =
      pubDate && !Number.isNaN(pubDate.getTime())
        ? pubDate.toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
    const outlet = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : fallbackOutlet;
    const snippet = descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 350) : '';

    if (!/^https?:\/\//i.test(url)) continue;
    items.push({ date, outlet, title, snippet, url, defaultStatus: '[Reported]' });
    if (items.length >= maxItems) break;
  }

  return items;
}

function parseSecAtomItems(xml, maxItems = 6) {
  const items = [];
  const blocks = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  const fourteenDaysAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;

  for (const block of blocks) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/);
    const linkMatch = block.match(/<link[^>]*href="([^"]+)"/);
    const updatedMatch = block.match(/<updated>([\s\S]*?)<\/updated>/);
    const summaryMatch = block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/);

    if (!titleMatch || !linkMatch) continue;
    const pubDate = updatedMatch ? new Date(updatedMatch[1].trim()) : null;
    if (pubDate && !Number.isNaN(pubDate.getTime()) && pubDate.getTime() < fourteenDaysAgo) {
      continue;
    }

    items.push({
      date:
        pubDate && !Number.isNaN(pubDate.getTime())
          ? pubDate.toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      outlet: 'SEC EDGAR (Form 8-K)',
      title: decodeXmlEntities(titleMatch[1]),
      snippet: summaryMatch ? decodeXmlEntities(summaryMatch[1]).slice(0, 300) : '',
      url: linkMatch[1].trim(),
      defaultStatus: '[Official]',
    });

    if (items.length >= maxItems) break;
  }

  return items;
}

async function fetchPublicSources() {
  const seenUrls = new Set();
  const collected = [];

  for (const src of RSS_SOURCES) {
    try {
      const headers =
        src.kind === 'atom'
          ? { 'User-Agent': 'INTC-Investor-Research-Archive contact@intc-investor.vercel.app' }
          : { 'User-Agent': 'INTC-Investor-Research-Archive/1.0' };

      const res = await fetch(src.url, { headers });
      if (!res.ok) {
        console.warn(`Source skipped (${res.status}): ${src.name}`);
        continue;
      }

      const xml = await res.text();
      const parsed =
        src.kind === 'atom'
          ? parseSecAtomItems(xml)
          : parseRssItems(xml, src.name);

      for (const item of parsed) {
        const key = normalizeUrl(item.url);
        if (!key || seenUrls.has(key)) continue;
        seenUrls.add(key);
        collected.push(item);
      }
    } catch (err) {
      console.warn(`Source fetch error (${src.name}): ${err.message}`);
    }
  }

  return collected.slice(0, 24);
}

async function callGeminiJson(prompt, stageName) {
  const endpoint = `https://generativelanguage.googleapis.com/${GEMINI_API_VERSION}/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;

  console.log(`[${stageName}] Calling Gemini API: version=${GEMINI_API_VERSION}, model=${GEMINI_MODEL}`);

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
          responseMimeType: 'application/json',
        },
      }),
    });
  } catch (networkErr) {
    throw new Error(
      `[${stageName}] Gemini network error (model=${GEMINI_MODEL}): ${networkErr.message}`,
    );
  }

  const rawBody = await response.text();
  if (!response.ok) {
    let detail = rawBody;
    try {
      const parsed = JSON.parse(rawBody);
      detail = `[${parsed?.error?.code ?? response.status} ${parsed?.error?.status ?? 'UNKNOWN'}] ${parsed?.error?.message ?? rawBody}`;
    } catch {
      // Keep rawBody
    }
    throw new Error(`[${stageName}] Gemini API error (http=${response.status}): ${detail}`);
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
      `[${stageName}] Gemini returned empty content (finishReason=${finishReason}, blockReason=${blockReason}).`,
    );
  }

  const cleaned = text.replace(/^```(?:json)?\r?\n/i, '').replace(/\r?\n```$/, '').trim();
  return JSON.parse(cleaned);
}

function validateReportSchema(report, allowedByUrl) {
  const errors = [];
  if (!report || typeof report !== 'object') return ['Report is not a JSON object'];
  if (!/^\d{4}-Q[1-4]$/.test(report.id || '')) errors.push(`Invalid id: ${report.id}`);
  if (!report.quarter || !report.headline || !report.summary) {
    errors.push('Missing quarter, headline, or summary');
  }
  if (!Array.isArray(report.metrics) || report.metrics.length < 3) {
    errors.push('metrics must contain at least 3 rows');
  }
  if (!Array.isArray(report.segments) || report.segments.length < 2) {
    errors.push('segments must contain at least 2 entries');
  }
  if (!Array.isArray(report.callTakeaways) || report.callTakeaways.length < 2) {
    errors.push('callTakeaways must contain at least 2 entries');
  }
  if (!report.valuationCheck || !report.valuationCheck.bandAssessment || !report.valuationCheck.rationale) {
    errors.push('valuationCheck is incomplete');
  }

  const verifiedSources = [];
  if (Array.isArray(report.sources)) {
    for (const src of report.sources) {
      const matched = allowedByUrl.get(normalizeUrl(src?.url));
      if (!matched) continue;
      verifiedSources.push({
        title: (src.title || matched.title).trim(),
        outlet: (src.outlet || matched.outlet).trim(),
        date: /^\d{4}-\d{2}-\d{2}$/.test(src.date || '') ? src.date : matched.date,
        url: matched.url,
        status: src.status === '[Official]' || matched.defaultStatus === '[Official]' ? '[Official]' : '[Reported]',
      });
    }
  }
  if (verifiedSources.length === 0) {
    errors.push('No verified source URLs matched fetched inputs');
  }

  report.sources = verifiedSources;
  return errors;
}

async function main() {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  const quarterlyPath = path.join(process.cwd(), 'src', 'data', 'quarterly.json');
  const existing = JSON.parse(await fs.readFile(quarterlyPath, 'utf8'));
  if (!Array.isArray(existing)) {
    throw new Error('src/data/quarterly.json must contain a JSON array.');
  }

  const existingIds = new Set(existing.map((r) => r.id));
  const sources = await fetchPublicSources();

  if (sources.length === 0) {
    console.log('No recent earnings or SEC 8-K sources collected. Skipping publish.');
    return;
  }

  const allowedByUrl = new Map(sources.map((s) => [normalizeUrl(s.url), s]));
  const sourcesBlock = sources
    .map(
      (s, i) =>
        `${i + 1}. date=${s.date} | outlet=${s.outlet} | type=${s.defaultStatus} | title=${s.title} | snippet=${s.snippet || 'N/A'} | url=${s.url}`,
    )
    .join('\n');

  // --- STAGE 1: QUALITY GATE CHECK ---
  const gatePrompt = `
You are a strict financial research quality gate.
Inspect the following recently collected public headlines and snippets for Intel Corporation (INTC):

${sourcesBlock}

Already published report IDs: ${Array.from(existingIds).join(', ') || 'none'}

Determine whether there is a NEW quarterly earnings release (not in the already published list) AND whether these collected snippets contain SUFFICIENT verified data for ALL THREE pillars:
1. Revenue, EPS, and next-quarter guidance figures
2. Foundry / 18A / 14A progress or customer commentary
3. Segment-level results (CCG/CCPG, DCAI, Intel Foundry)

Return ONLY a JSON object:
{
  "detectedQuarterId": "YYYY-QN" or null,
  "detectedQuarterLabel": "QN YYYY" or null,
  "alreadyPublished": true/false,
  "isSufficient": true/false,
  "missingItems": ["list exact missing items if not sufficient"],
  "reason": "one concise sentence"
}

Be conservative. If specific earnings figures, foundry remarks, or segment numbers are missing from the actual snippets, set "isSufficient": false. Never assume facts not in the snippets.
`;

  const gate = await callGeminiJson(gatePrompt, 'Stage 1 — Quality Gate');
  console.log('Quality Gate result:', JSON.stringify(gate, null, 2));

  if (!gate?.detectedQuarterId || !/^\d{4}-Q[1-4]$/.test(gate.detectedQuarterId)) {
    console.log('No new quarterly earnings release detected. Exiting cleanly.');
    return;
  }

  if (existingIds.has(gate.detectedQuarterId) || gate.alreadyPublished) {
    console.log(`Quarter ${gate.detectedQuarterId} is already published. Exiting cleanly.`);
    return;
  }

  if (gate.isSufficient !== true) {
    console.log(
      `Quality Gate NOT passed for ${gate.detectedQuarterId}. Missing: ${(gate.missingItems || []).join('; ') || gate.reason || 'insufficient source data'}. Skipping publish.`,
    );
    return;
  }

  // --- STAGE 2: DRAFT & SELF-VERIFICATION ---
  const today = new Date().toISOString().slice(0, 10);
  const draftPrompt = `
You are an objective semiconductor equity research analyst publishing a Quarterly Earnings Deep Dive for Intel Corporation (INTC) on INTC Investor.

Target quarter: ${gate.detectedQuarterId} (${gate.detectedQuarterLabel || gate.detectedQuarterId})
Existing My INTC Projection bands:
- Accumulation Zone: $48 – $60
- Base Case: $85 – $91
- Trim / Overshoot Zone: $130 – $142+

Collected verified sources (ONLY use numbers and facts present in these sources—do NOT fabricate, extrapolate, or guess any metric; write "N/A (Pending official filing)" for unavailable values):
${sourcesBlock}

Return ONLY a valid JSON object matching this exact schema:
{
  "id": "${gate.detectedQuarterId}",
  "quarter": "${gate.detectedQuarterLabel || gate.detectedQuarterId}",
  "periodEnded": "YYYY-MM-DD or N/A (Pending official filing)",
  "releaseDate": "YYYY-MM-DD",
  "publishedAt": "${today}",
  "headline": "concise factual headline under 16 words",
  "summary": "2 concise plain-English sentences, no hype or exclamation marks",
  "overallVerdict": "e.g. Mixed — Q4 Beat, Conservative Guide",
  "qualityGate": {
    "passed": true,
    "checkedAt": "${today}",
    "notes": "one concise verification note"
  },
  "metrics": [
    { "metric": "Total Revenue", "guidance": "...", "actual": "...", "nextQuarter": "...", "verdict": "Beat|Miss|In-Line|N/A", "status": "[Official]|[Reported]|[Estimate]" }
  ],
  "segments": [
    { "name": "Client Computing & Physical AI (CCPG)", "revenue": "...", "change": "...", "commentary": "...", "status": "[Official]|[Reported]|[Estimate]" }
  ],
  "callTakeaways": [
    { "topic": "18A / 14A Progress", "detail": "...", "status": "[Official]|[Reported]|[Estimate]" }
  ],
  "valuationCheck": {
    "referencePriceNote": "grounded reference price/multiple note or N/A (Pending official filing)",
    "bandAssessment": "Accumulation Zone ($48 – $60) | Base Case ($85 – $91) | Trim / Overshoot Zone ($130 – $142+)",
    "rationale": "objective assessment versus the 3 bands without buy/sell calls or price targets",
    "watchpoints": ["2-4 concrete checkpoints for next quarter"]
  },
  "sources": [
    { "title": "...", "outlet": "...", "date": "YYYY-MM-DD", "url": "EXACT url from input", "status": "[Official]|[Reported]" }
  ]
}

Strict rules:
- Objective third-person tone. No "guaranteed", "inevitable", "buy", "sell", or exclamation marks.
- Exclude any claim that cannot be traced to an input source URL.
- Include only verbatim URLs from the input source list inside "sources".
`;

  const draft = await callGeminiJson(draftPrompt, 'Stage 2 — Deep Dive Generation');
  const schemaErrors = validateReportSchema(draft, allowedByUrl);
  if (schemaErrors.length > 0) {
    console.log(
      `Stage 2 self-verification failed for ${gate.detectedQuarterId}: ${schemaErrors.join('; ')}. Skipping publish.`,
    );
    return;
  }

  const serialized = JSON.stringify(draft);
  if (/\b(strong buy|easy upside|guaranteed|no risk)\b/i.test(serialized)) {
    console.log('Stage 2 self-verification flagged prohibited advisory wording. Skipping publish.');
    return;
  }

  const updated = [draft, ...existing].sort((a, b) => (b.id || '').localeCompare(a.id || ''));
  await fs.writeFile(quarterlyPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
  console.log(
    `Published Quarterly Earnings Deep Dive for ${draft.id} to src/data/quarterly.json (${draft.sources.length} verified sources).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
