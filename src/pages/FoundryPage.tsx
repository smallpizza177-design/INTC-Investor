import React from 'react';
import { getArticlesByCategory } from '../lib/content';
import { ArticleTable } from '../components/ArticleTable';
import { ArticleView } from '../components/ArticleView';

export const FoundryPage: React.FC = () => {
  const articles = getArticlesByCategory('Foundry & Tech');

  return (
    <div>
      <section className="border-b border-[#DBE3EC] bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="font-mono text-[11px] font-semibold tracking-wider text-[#0068B5] uppercase">
            Foundry &amp; Tech
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1F3A]">
            Process Nodes &amp; Advanced Packaging
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Technical tracking across <span className="font-mono">Intel 18A</span>,{' '}
            <span className="font-mono">18A-P</span>, <span className="font-mono">14A</span>,{' '}
            <span className="font-mono">PowerVia</span> (BSPD),{' '}
            <span className="font-mono">EMIB / EMIB-T</span>, and{' '}
            <span className="font-mono">TSMC N2</span>.
          </p>
          <div className="mt-6">
            <ArticleTable articles={articles} caption="Foundry & Packaging Notes" />
          </div>
        </div>
      </section>

      {articles.length > 0 && (
        <div className="divide-y divide-[#DBE3EC]">
          {articles.map((article) => (
            <ArticleView key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
};
