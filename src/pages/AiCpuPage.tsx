import React from 'react';
import { getArticlesByCategory } from '../lib/content';
import { ArticleView } from '../components/ArticleView';

export const AiCpuPage: React.FC = () => {
  const articles = getArticlesByCategory('AI CPU & Spillover');
  const primary = articles[0];

  if (!primary) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-slate-600">
        No AI CPU &amp; Spillover notes published yet.
      </div>
    );
  }

  return (
    <div>
      {articles.map((article) => (
        <ArticleView key={article.id} article={article} />
      ))}
    </div>
  );
};
