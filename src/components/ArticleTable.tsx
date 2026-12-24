import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Article } from '../types/content';

interface ArticleTableProps {
  articles: Article[];
  caption?: string;
  pageSize?: number;
}

export const ArticleTable: React.FC<ArticleTableProps> = ({ articles, caption, pageSize }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const isPaginated = typeof pageSize === 'number' && pageSize > 0;
  const totalItems = articles.length;
  const totalPages = isPaginated ? Math.max(1, Math.ceil(totalItems / pageSize)) : 1;
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = isPaginated ? (safePage - 1) * pageSize : 0;

  const visibleArticles = useMemo(
    () => (isPaginated ? articles.slice(startIdx, startIdx + pageSize) : articles),
    [articles, isPaginated, startIdx, pageSize],
  );

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, idx) => idx + 1),
    [totalPages],
  );

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={containerRef} className="scroll-mt-16">
      <div className="overflow-hidden rounded-[6px] border border-[#DBE3EC] bg-white">
        {caption && (
          <div className="border-b border-[#DBE3EC] bg-[#F8FAFC] px-4 py-2.5">
            <h3 className="font-mono text-[11px] font-semibold tracking-wider text-[#0B1F3A] uppercase">
              {caption}
            </h3>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Tag
                </th>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Title &amp; Summary
                </th>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Category
                </th>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Last Verified
                </th>
                <th className="px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">Read</th>
              </tr>
            </thead>
            <tbody>
              {visibleArticles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                    No research notes match the current filter.
                  </td>
                </tr>
              ) : (
                visibleArticles.map((article) => {
                  const isTbd = article.lastVerified.toLowerCase().includes('tbd');
                  return (
                    <tr
                      key={article.id}
                      className="border-b border-[#DBE3EC] transition-colors last:border-b-0 even:bg-[#F8FAFC] hover:bg-[#F0F6FC]"
                    >
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top whitespace-nowrap">
                        <span
                          className={[
                            'inline-flex rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase',
                            article.isWeekly
                              ? 'border-cyan-600/30 bg-cyan-50 text-cyan-900'
                              : 'border-[#0068B5]/30 bg-[#0068B5]/10 text-[#0068B5]',
                          ].join(' ')}
                        >
                          {article.tag}
                        </span>
                      </td>
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top">
                        <Link
                          to={`/articles/${article.slug}`}
                          className="font-semibold text-[#0B1F3A] hover:text-[#0068B5] hover:underline"
                        >
                          {article.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {article.summary}
                        </p>
                      </td>
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top font-mono text-[11px] whitespace-nowrap text-slate-700">
                        {article.category}
                      </td>
                      <td className="border-r border-[#DBE3EC] px-3.5 py-3 align-top font-mono text-[11px] whitespace-nowrap">
                        <span className={isTbd ? 'font-medium text-amber-700' : 'text-slate-700'}>
                          {article.lastVerified}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 align-top whitespace-nowrap">
                        <Link
                          to={`/articles/${article.slug}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0068B5] hover:underline"
                        >
                          Open
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Minimal Responsive Pagination (shown when more than 1 page) */}
      {isPaginated && totalPages > 1 && (
        <nav
          aria-label="Research table pagination"
          className="mt-4 flex items-center justify-between gap-3 border-t border-[#DBE3EC] pt-3.5"
        >
          <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
            Showing {startIdx + 1}&ndash;{Math.min(startIdx + pageSize, totalItems)} of {totalItems}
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
  );
};
