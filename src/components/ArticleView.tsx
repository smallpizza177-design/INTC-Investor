import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Calendar,
  CheckCircle2,
  FileText,
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  GitCompareArrows,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Article } from '../types/content';
import { StatusBadge } from './StatusBadge';
import { KofiSupportBar } from './KofiSupportBar';

interface ArticleViewProps {
  article: Article;
  showBackLink?: boolean;
}

function renderStatusInline(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      const parts = child.split(/(\[(?:Official|Reported|Estimate)\])/g);
      if (parts.length === 1) return child;
      return parts.map((part, idx) =>
        /^\[(Official|Reported|Estimate)\]$/.test(part) ? (
          <StatusBadge key={idx} label={part} />
        ) : (
          part
        ),
      );
    }
    return child;
  });
}

export const ArticleView: React.FC<ArticleViewProps> = ({ article, showBackLink = false }) => {
  const isTbd = article.lastVerified.toLowerCase().includes('tbd');

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {showBackLink && (
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#0068B5] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Archive Index
        </Link>
      )}

      {/* Article Header */}
      <header className="mb-6 rounded-[6px] border border-[#DBE3EC] bg-[#0B1F3A] p-6 text-white">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-[4px] border border-[#00C7FD]/40 bg-[#0068B5] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
            {article.tag}
          </span>
          <span className="rounded-[4px] border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-200">
            {article.category}
          </span>
          <span className="rounded-[4px] border border-white/15 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            {article.tone === 'first-person' ? 'Tone: 1st-Person' : 'Tone: 3rd-Person Data'}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
          {article.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">{article.summary}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 font-mono text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#00C7FD]" />
            Published: {article.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${isTbd ? 'text-amber-400' : 'text-[#00C7FD]'}`}
            />
            Last Verified:{' '}
            <strong className={isTbd ? 'text-amber-300' : 'text-white'}>
              {article.lastVerified}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#00C7FD]" />
            ID: {article.id}
          </span>
          {article.sourceUrl && (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#00C7FD] hover:underline"
            >
              Primary Source
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </header>

      {/* Fixed Top Key Insights Box */}
      <section
        aria-label="Key Insights"
        className="mb-6 rounded-[6px] border border-[#0068B5]/35 bg-[#F4F8FC]"
      >
        <div className="flex items-center justify-between border-b border-[#0068B5]/20 bg-[#0068B5]/8 px-4 py-2.5">
          <h2 className="font-mono text-xs font-bold tracking-wider text-[#0B1F3A] uppercase">
            Key Insights &mdash; 3-Line Summary
          </h2>
          <span className="font-mono text-[10px] font-medium text-[#0068B5] uppercase">
            Fixed Format
          </span>
        </div>
        <dl className="divide-y divide-[#0068B5]/15">
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
            <dt className="font-mono text-[11px] font-semibold tracking-wide text-[#0068B5] uppercase">
              Conclusion
            </dt>
            <dd className="text-sm leading-snug text-slate-800">
              {renderStatusInline(article.keyConclusion)}
            </dd>
          </div>
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
            <dt className="font-mono text-[11px] font-semibold tracking-wide text-[#0068B5] uppercase">
              Key Metric
            </dt>
            <dd className="text-sm leading-snug text-slate-800">
              {renderStatusInline(article.keyMetric)}
            </dd>
          </div>
          <div className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
            <dt className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
              <AlertTriangle className="h-3 w-3" />
              Key Risk
            </dt>
            <dd className="text-sm leading-snug text-slate-800">
              {renderStatusInline(article.keyRisk)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Optional Objective Delta Box: What Changed vs. Last Week */}
      {article.whatChanged && article.whatChanged.length > 0 && (
        <section
          aria-label="What Changed vs. Last Week"
          className="mb-8 rounded-[6px] border border-[#DBE3EC] border-l-2 border-l-[#00C7FD] bg-white"
        >
          <div className="flex items-center justify-between border-b border-[#DBE3EC] bg-[#F8FAFC] px-4 py-2">
            <h2 className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0B1F3A] uppercase">
              <GitCompareArrows className="h-3.5 w-3.5 text-[#0068B5]" />
              What Changed vs. Last Week
            </h2>
            <span className="font-mono text-[10px] font-medium text-slate-500 uppercase">
              Delta Log
            </span>
          </div>
          <ul className="space-y-1.5 px-4 py-3 text-[13px] leading-relaxed text-slate-800">
            {article.whatChanged.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#0068B5]"
                />
                <span>{renderStatusInline(item)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Markdown Body */}
      <div className="article-prose">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <div className="my-5 overflow-x-auto rounded-[6px] border border-[#DBE3EC]">
                <table className="w-full border-collapse text-left text-sm">{children}</table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="bg-[#0B1F3A] text-white">{children}</thead>
            ),
            th: ({ children }) => (
              <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold tracking-wide uppercase last:border-r-0">
                {children}
              </th>
            ),
            tr: ({ children }) => (
              <tr className="border-b border-[#DBE3EC] last:border-b-0 even:bg-[#F8FAFC]">
                {children}
              </tr>
            ),
            td: ({ children }) => (
              <td className="border-r border-[#DBE3EC] px-3.5 py-2.5 align-top text-[13px] leading-snug text-slate-800 last:border-r-0">
                {renderStatusInline(children)}
              </td>
            ),
            code: ({ children }) => {
              const text = String(children).trim();
              if (/^\[(Official|Reported|Estimate)\]$/.test(text)) {
                return <StatusBadge label={text} />;
              }
              return <code>{children}</code>;
            },
            p: ({ children }) => <p>{renderStatusInline(children)}</p>,
            li: ({ children }) => <li>{renderStatusInline(children)}</li>,
          }}
        >
          {article.body}
        </ReactMarkdown>
      </div>

      {/* Ko-fi Support Bar */}
      <KofiSupportBar />

      {/* Fixed Footer Metadata & Disclaimer */}
      <footer className="mt-6 rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono text-[11px] text-slate-600">
            Last Verified:{' '}
            <span className={isTbd ? 'font-semibold text-amber-700' : 'font-semibold text-[#0B1F3A]'}>
              {article.lastVerified}
            </span>
          </div>
          <div className="font-mono text-[11px] font-semibold text-[#0B1F3A]">
            Not financial advice. Personal research log.
          </div>
        </div>
      </footer>
    </article>
  );
};
