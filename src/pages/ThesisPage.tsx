import React from 'react';
import { getArticlesByCategory } from '../lib/content';
import { ArticleView } from '../components/ArticleView';

export const ThesisPage: React.FC = () => {
  const articles = getArticlesByCategory('Thesis');
  const thesis = articles[0];

  if (!thesis) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-slate-600">
        Thesis document not found.
      </div>
    );
  }

  return <ArticleView article={thesis} />;
};
