import React from 'react';
import { ExternalLink, MessageSquareWarning } from 'lucide-react';
import { RUMOR_ITEMS, RUMORS_META, type RumorStatus } from '../data/rumors';

const STATUS_STYLES: Record<RumorStatus, string> = {
  Unverified: 'border-amber-500/40 bg-amber-50 text-amber-800',
  Tracking: 'border-[#0068B5]/30 bg-[#0068B5]/10 text-[#0068B5]',
  Debunked: 'border-rose-500/35 bg-rose-50 text-rose-800',
  Confirmed: 'border-emerald-600/35 bg-emerald-50 text-emerald-800',
};

interface RumorsSectionProps {
  compact?: boolean;
}

export const RumorsSection: React.FC<RumorsSectionProps> = ({ compact = false }) => {
  return (
    <section
      id="market-chatter"
      aria-label="Market Chatter and Unverified Rumors"
      className={compact ? 'py-10' : 'border-t border-[#DBE3EC] bg-[#F8FAFC] py-10'}
    >
      <div
        className={
          compact
            ? 'mx-auto max-w-4xl px-4 sm:px-6 lg:px-8'
            : 'mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'
        }
      >
        <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-amber-800 uppercase">
              <MessageSquareWarning className="h-3.5 w-3.5" />
              Non-Official Log
            </div>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-[#0B1F3A]">
              {RUMORS_META.title}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            {RUMOR_ITEMS.length} Logged {RUMOR_ITEMS.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* One-line Notice */}
        <p className="mb-4 rounded-[4px] border border-amber-500/35 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
          {RUMORS_META.notice}
        </p>

        {/* Desktop Table */}
        <div className="hidden overflow-hidden rounded-[6px] border border-[#DBE3EC] bg-white md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="w-28 border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Date
                </th>
                <th className="w-56 border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Source
                </th>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Claim / Summary
                </th>
                <th className="w-28 px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {RUMOR_ITEMS.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-500">
                    No unverified rumors logged.
                  </td>
                </tr>
              ) : (
                RUMOR_ITEMS.map((item) => {
                  const href = item.sourceUrl || item.url;
                  return (
                    <tr
                      key={item.id}
                      className="border-b border-[#DBE3EC] last:border-b-0 even:bg-[#F8FAFC]"
                    >
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top font-mono text-[11px] whitespace-nowrap text-slate-600">
                        {item.date}
                      </td>
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top font-mono text-[11px] text-[#0B1F3A]">
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-start gap-1 text-[#0068B5] hover:underline"
                          >
                            <span>{item.source}</span>
                            <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          item.source
                        )}
                      </td>
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top text-[13px] leading-snug text-slate-800">
                        <span>{item.claim}</span>
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 inline-flex items-center gap-0.5 font-mono text-[11px] font-medium text-[#0068B5] hover:underline"
                          >
                            Link
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </td>
                      <td className="px-3.5 py-3 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase ${STATUS_STYLES[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Cards (no horizontal scroll) */}
        <div className="space-y-2.5 md:hidden">
          {RUMOR_ITEMS.length === 0 ? (
            <div className="rounded-[6px] border border-[#DBE3EC] bg-white px-4 py-5 text-center text-xs text-slate-500">
              No unverified rumors logged.
            </div>
          ) : (
            RUMOR_ITEMS.map((item) => {
              const href = item.sourceUrl || item.url;
              return (
                <div
                  key={item.id}
                  className="rounded-[6px] border border-[#DBE3EC] bg-white p-3.5"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{item.date}</span>
                    <span
                      className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase ${STATUS_STYLES[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] font-medium text-[#0B1F3A]">
                    {item.source}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{item.claim}</p>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0068B5] hover:underline"
                    >
                      View source
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
