import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Article } from '../types/content';

interface ArticleTableProps {
  articles: Article[];
  caption?: string;
}

export const ArticleTable: React.FC<ArticleTableProps> = ({ articles, caption }) => {
  return (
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
            {articles.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                  No research notes match the current filter.
                </td>
              </tr>
            ) : (
              articles.map((article) => {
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
  );
};
