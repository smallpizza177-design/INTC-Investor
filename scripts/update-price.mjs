import fs from 'node:fs/promises';
import path from 'node:path';

const SYMBOL = 'INTC';
const YAHOO_CHART_URL = `https://query1.finance.yahoo.com/v8/finance/chart/${SYMBOL}?range=5d&interval=1d`;

async function fetchLatestClose() {
  const res = await fetch(YAHOO_CHART_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; INTC-Investor-Archive/1.0)',
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Yahoo Finance returned HTTP ${res.status}`);
  }

  const data = await res.json();
  const result = data?.chart?.result?.[0];
  const meta = result?.meta;
  const closes = result?.indicators?.quote?.[0]?.close || [];
  const timestamps = result?.timestamp || [];

  // Find latest valid finite close
  let latestPrice = null;
  let latestTs = null;
  for (let i = closes.length - 1; i >= 0; i--) {
    const val = closes[i];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      latestPrice = val;
      latestTs = timestamps[i] ?? meta?.regularMarketTime ?? null;
      break;
    }
  }

  if (latestPrice === null && typeof meta?.regularMarketPrice === 'number' && meta.regularMarketPrice > 0) {
    latestPrice = meta.regularMarketPrice;
    latestTs = meta?.regularMarketTime ?? null;
  }

  if (latestPrice === null) {
    throw new Error('No valid INTC close price found in Yahoo Finance response');
  }

  const asOf =
    typeof latestTs === 'number' && Number.isFinite(latestTs)
      ? new Date(latestTs * 1000).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

  return {
    symbol: SYMBOL,
    price: Number(latestPrice.toFixed(2)),
    currency: meta?.currency || 'USD',
    asOf,
    source: 'Yahoo Finance',
  };
}

async function main() {
  const outPath = path.join(process.cwd(), 'src', 'data', 'price.json');

  try {
    const nextData = await fetchLatestClose();
    let unchanged = false;

    try {
      const existing = JSON.parse(await fs.readFile(outPath, 'utf8'));
      if (existing?.price === nextData.price && existing?.asOf === nextData.asOf) {
        unchanged = true;
      }
    } catch {
      // Existing file missing or unreadable; proceed to write fresh data
    }

    if (unchanged) {
      console.log(`INTC price unchanged (${nextData.price} as of ${nextData.asOf}).`);
      return;
    }

    await fs.writeFile(outPath, `${JSON.stringify(nextData, null, 2)}\n`, 'utf8');
    console.log(`Updated src/data/price.json: ${nextData.price} ${nextData.currency} (${nextData.asOf}).`);
  } catch (err) {
    console.warn(`Price update skipped (keeping existing price.json): ${err.message}`);
    // Exit cleanly so CI builds and workflows never break on transient quote errors
  }
}

main();
