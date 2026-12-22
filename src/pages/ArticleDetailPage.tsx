import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticleBySlug } from '../lib/content';
import { ArticleView } from '../components/ArticleView';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getArticleBySlug(slug) : undefined;

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="font-mono text-xs font-semibold text-[#0068B5] uppercase">404</div>
        <h1 className="mt-2 text-2xl font-bold text-[#0B1F3A]">Research Note Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested entry does not exist in this archive.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex rounded-[4px] bg-[#0068B5] px-4 py-2 text-sm font-medium text-white hover:bg-[#0071C5]"
        >
          Return to Archive Index
        </Link>
      </div>
    );
  }

  return <ArticleView article={article} showBackLink />;
};
