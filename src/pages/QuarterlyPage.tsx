import React, { useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { QUARTERLY_REPORTS } from '../data/quarterly';
import { PROJECTION_BANDS } from '../data/projection';
import { StatusBadge } from '../components/StatusBadge';
import { KofiSupportBar } from '../components/KofiSupportBar';

const VERDICT_STYLES: Record<string, string> = {
  Beat: 'border-emerald-600/35 bg-emerald-50 text-emerald-800',
  Miss: 'border-rose-500/35 bg-rose-50 text-rose-800',
  'In-Line': 'border-slate-400/40 bg-slate-100 text-slate-700',
  'N/A': 'border-slate-300 bg-white text-slate-500',
};

export const QuarterlyPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(QUARTERLY_REPORTS[0]?.id ?? '');
  const report = QUARTERLY_REPORTS.find((r) => r.id === selectedId) ?? QUARTERLY_REPORTS[0];

  if (!report) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-600">
        No quarterly deep-dive reports published yet.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 rounded-[6px] border border-[#DBE3EC] bg-[#0B1F3A] p-6 text-white">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#00C7FD]/40 bg-[#0068B5] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Quarterly Earnings Deep Dive
          </div>
          {report.qualityGate.passed && (
            <span className="inline-flex items-center gap-1 rounded-[4px] border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-emerald-200 uppercase">
              <ShieldCheck className="h-3 w-3" />
              Verified Archive
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
          {report.quarter}: {report.headline}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">{report.summary}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 font-mono text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#00C7FD]" />
            Release Date: {report.releaseDate}
          </span>
          <span>Period Ended: {report.periodEnded}</span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#00C7FD]" />
            Reviewed: {report.qualityGate.checkedAt}
          </span>
          <span className="rounded-[4px] border border-white/20 bg-white/10 px-2 py-0.5 text-white">
            {report.overallVerdict}
          </span>
        </div>
      </header>

      {/* Quarter Archive Selector */}
      {QUARTERLY_REPORTS.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Archive:
          </span>
          {QUARTERLY_REPORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={[
                'rounded-[4px] border px-3 py-1.5 font-mono text-xs font-semibold transition-colors',
                item.id === report.id
                  ? 'border-[#0068B5] bg-[#0068B5] text-white'
                  : 'border-[#DBE3EC] bg-white text-slate-700 hover:border-[#0068B5]/60 hover:text-[#0068B5]',
              ].join(' ')}
            >
              {item.quarter}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-10">
        {/* 1. Executive Summary & Beat/Miss */}
        <section>
          <h2 className="mb-3 border-b border-[#DBE3EC] pb-2 text-lg font-bold tracking-tight text-[#0B1F3A]">
            1. Executive Summary &amp; Beat / Miss
          </h2>
          <div className="overflow-x-auto rounded-[6px] border border-[#DBE3EC] bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Metric
                  </th>
                  <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Prior Guide
                  </th>
                  <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Actual
                  </th>
                  <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Next Q Guide
                  </th>
                  <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Result
                  </th>
                  <th className="px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.metrics.map((row) => (
                  <tr
                    key={row.metric}
                    className="border-b border-[#DBE3EC] last:border-b-0 even:bg-[#F8FAFC]"
                  >
                    <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 font-medium text-[#0B1F3A]">
                      {row.metric}
                    </td>
                    <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 font-mono text-xs text-slate-600">
                      {row.guidance}
                    </td>
                    <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0B1F3A]">
                      {row.actual}
                    </td>
                    <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 font-mono text-xs text-slate-700">
                      {row.nextQuarter}
                    </td>
                    <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${VERDICT_STYLES[row.verdict] || VERDICT_STYLES['N/A']}`}
                      >
                        {row.verdict}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <StatusBadge label={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Segment Breakdown */}
        <section>
          <h2 className="mb-3 border-b border-[#DBE3EC] pb-2 text-lg font-bold tracking-tight text-[#0B1F3A]">
            2. Segment Breakdown
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {report.segments.map((seg) => (
              <div
                key={seg.name}
                className="flex flex-col rounded-[6px] border border-[#DBE3EC] border-t-2 border-t-[#0068B5] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-bold leading-snug text-[#0B1F3A]">{seg.name}</h3>
                  <StatusBadge label={seg.status} />
                </div>
                <div className="mt-2 font-mono text-xl font-bold text-[#0B1F3A]">
                  {seg.revenue}
                </div>
                <div className="mt-0.5 font-mono text-[11px] font-medium text-[#0068B5]">
                  {seg.change}
                </div>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-700">
                  {seg.commentary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Earnings Call & Q&A Takeaways */}
        <section>
          <h2 className="mb-3 border-b border-[#DBE3EC] pb-2 text-lg font-bold tracking-tight text-[#0B1F3A]">
            3. Earnings Call &amp; Q&amp;A Takeaways
          </h2>
          <div className="divide-y divide-[#DBE3EC] overflow-hidden rounded-[6px] border border-[#DBE3EC] bg-white">
            {report.callTakeaways.map((item) => (
              <div
                key={item.topic}
                className="grid gap-1.5 px-4 py-3.5 sm:grid-cols-[190px_1fr_auto] sm:items-start sm:gap-4"
              >
                <div className="font-mono text-[11px] font-bold tracking-wide text-[#0068B5] uppercase">
                  {item.topic}
                </div>
                <p className="text-[13px] leading-relaxed text-slate-800">{item.detail}</p>
                <div className="sm:text-right">
                  <StatusBadge label={item.status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Thesis & Valuation Check */}
        <section>
          <h2 className="mb-3 border-b border-[#DBE3EC] pb-2 text-lg font-bold tracking-tight text-[#0B1F3A]">
            4. Thesis &amp; Valuation Check
          </h2>
          <div className="rounded-[6px] border border-[#0068B5]/30 bg-[#F4F8FC] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0068B5] uppercase">
                Current Band Placement
              </span>
              <span className="rounded-[4px] border border-[#0B1F3A]/20 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B1F3A]">
                {report.valuationCheck.bandAssessment}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PROJECTION_BANDS.map((band) => (
                <div
                  key={band.id}
                  className="rounded-[4px] border border-[#DBE3EC] bg-white px-3 py-2"
                >
                  <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    {band.label}
                  </div>
                  <div className="font-mono text-sm font-bold text-[#0B1F3A]">{band.range}</div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs font-medium text-slate-600">
              {report.valuationCheck.referencePriceNote}
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-800">
              {report.valuationCheck.rationale}
            </p>

            <div className="mt-4 border-t border-[#0068B5]/15 pt-3">
              <div className="mb-1.5 font-mono text-[11px] font-bold tracking-wide text-[#0B1F3A] uppercase">
                Key Watchpoints for Next Quarter
              </div>
              <ul className="list-square space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                {report.valuationCheck.watchpoints.map((wp) => (
                  <li key={wp}>{wp}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 5. Sources & Verification */}
        <section>
          <h2 className="mb-3 border-b border-[#DBE3EC] pb-2 text-lg font-bold tracking-tight text-[#0B1F3A]">
            5. Sources &amp; Verification
          </h2>
          <div className="divide-y divide-[#DBE3EC] overflow-hidden rounded-[6px] border border-[#DBE3EC] bg-white">
            {report.sources.map((src, idx) => {
              const href = src.sourceUrl || src.url;
              return (
                <div
                  key={href || `${src.outlet}-${src.title}-${idx}`}
                  className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0068B5] hover:underline"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[13px] font-medium text-[#0B1F3A]">{src.title}</span>
                    )}
                    <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {src.outlet} &middot; {src.date}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge label={src.status} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Ko-fi Support Bar */}
      <KofiSupportBar />

      {/* Footer Disclaimer */}
      <footer className="mt-6 rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4">
        <div className="flex flex-col gap-2 font-mono text-[11px] sm:flex-row sm:items-center sm:justify-between">
          <span className="text-slate-600">
            Published: {report.publishedAt} &middot; Release: {report.releaseDate}
          </span>
          <span className="font-semibold text-[#0B1F3A]">
            Not financial advice. Personal research log.
          </span>
        </div>
      </footer>
    </div>
  );
};
