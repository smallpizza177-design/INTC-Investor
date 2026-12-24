import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, MessageSquareWarning } from 'lucide-react';
import { RUMOR_ITEMS, RUMORS_META, type RumorStatus } from '../data/rumors';

const ITEMS_PER_PAGE = 5;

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
  const sectionRef = useRef<HTMLElement>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const totalItems = RUMOR_ITEMS.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;

  const visibleItems = useMemo(
    () => RUMOR_ITEMS.slice(startIdx, startIdx + ITEMS_PER_PAGE),
    [startIdx],
  );

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, idx) => idx + 1),
    [totalPages],
  );

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="market-chatter"
      aria-label="Market Chatter and Unverified Rumors"
      className={
        compact
          ? 'scroll-mt-16 py-10'
          : 'scroll-mt-16 border-t border-[#DBE3EC] bg-[#F8FAFC] py-10'
      }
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
            {totalItems} Logged {totalItems === 1 ? 'Item' : 'Items'}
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
              {visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-500">
                    No unverified rumors logged.
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => {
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
          {visibleItems.length === 0 ? (
            <div className="rounded-[6px] border border-[#DBE3EC] bg-white px-4 py-5 text-center text-xs text-slate-500">
              No unverified rumors logged.
            </div>
          ) : (
            visibleItems.map((item) => {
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

        {/* Minimal Responsive Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Rumors pagination"
            className="mt-4 flex items-center justify-between gap-3 border-t border-[#DBE3EC] pt-3.5"
          >
            <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
              Showing {startIdx + 1}&ndash;{Math.min(startIdx + ITEMS_PER_PAGE, totalItems)} of{' '}
              {totalItems}
            </span>

            <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[4px] border border-[#DBE3EC] bg-white px-2.5 font-mono text-[11px] font-medium whitespace-nowrap text-[#0B1F3A] transition-colors hover:border-[#0068B5] hover:text-[#0068B5] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#DBE3EC] disabled:hover:text-[#0B1F3A]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {/* Mobile compact page indicator */}
              <span className="px-2 font-mono text-[11px] font-medium whitespace-nowrap text-slate-600 sm:hidden">
                {safePage} / {totalPages}
              </span>

              {/* Desktop numbered buttons */}
              <div className="hidden items-center gap-1 sm:flex">
                {pageNumbers.map((page) => {
                  const isActive = page === safePage;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      aria-current={isActive ? 'page' : undefined}
                      className={[
                        'inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center rounded-[4px] border px-2 font-mono text-[11px] font-medium whitespace-nowrap transition-colors',
                        isActive
                          ? 'border-[#0068B5] bg-[#0068B5] text-white'
                          : 'border-[#DBE3EC] bg-white text-slate-700 hover:border-[#0068B5] hover:text-[#0068B5]',
                      ].join(' ')}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[4px] border border-[#DBE3EC] bg-white px-2.5 font-mono text-[11px] font-medium whitespace-nowrap text-[#0B1F3A] transition-colors hover:border-[#0068B5] hover:text-[#0068B5] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#DBE3EC] disabled:hover:text-[#0B1F3A]"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
};
