import React from 'react';
import priceData from '../data/price.json';

// Easily editable commentary bands (0-35, 36-65, 66-100)
const THESIS_INDEX_COMMENTS = {
  undervalued: "Well, looks cheap to me. Doesn't mean it won't go lower though.",
  fair: "Fair enough. Let's see the actual numbers.",
  overheated: 'Okay, maybe a bit ahead of itself here.',
};

// Piecewise linear scale mapping: $48 -> 0, $88 -> 50, $142 -> 100
function mapPriceToIndex(price: number): number {
  if (!Number.isFinite(price) || price <= 48) return 0;
  if (price >= 142) return 100;
  if (price <= 88) {
    return ((price - 48) / (88 - 48)) * 50;
  }
  return 50 + ((price - 88) / (142 - 88)) * 50;
}

function getComment(score: number): string {
  if (score <= 35) return THESIS_INDEX_COMMENTS.undervalued;
  if (score <= 65) return THESIS_INDEX_COMMENTS.fair;
  return THESIS_INDEX_COMMENTS.overheated;
}

export const IntelIndex: React.FC = () => {
  const score = mapPriceToIndex(priceData.price);
  const clampedPct = Math.max(2, Math.min(98, score));
  const comment = getComment(score);

  return (
    <div
      aria-label="INTC Thesis Index"
      className="flex h-full flex-col justify-center rounded-[6px] border border-[#1E3A5F] bg-[#07162B]/90 px-5 py-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
          INTC Thesis Index
        </h2>
      </div>

      {/* Labels above bar */}
      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-normal tracking-wide text-slate-400">
        <span>Undervalued</span>
        <span>Fair</span>
        <span>Overheated</span>
      </div>

      {/* Continuous gradient bar (numbers intentionally hidden) */}
      <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-[#00C7FD] via-[#64748B] to-[#F59E0B]">
        <div
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#07162B] bg-white shadow-sm transition-all duration-300"
          style={{ left: `${clampedPct}%` }}
          aria-hidden="true"
        />
      </div>

      {/* Personal commentary */}
      <p className="mt-3 text-[13px] leading-snug text-slate-200">&ldquo;{comment}&rdquo;</p>
      <p className="mt-1 font-mono text-[10px] text-slate-500">
        Just my take &middot; Latest close
      </p>
    </div>
  );
};
