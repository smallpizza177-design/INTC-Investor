import React from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import { getArticlesByCategory, weeklyArticles } from '../lib/content';
import { ArticleView } from '../components/ArticleView';
import { ArticleTable } from '../components/ArticleTable';

export const TrackerPage: React.FC = () => {
  const trackerNotes = getArticlesByCategory('Valuation & Tracker');
  const primaryTracker = trackerNotes[0];

  return (
    <div>
      {/* Primary Earnings & Milestone Tracker */}
      {primaryTracker && <ArticleView article={primaryTracker} />}

      {/* Auto-generated Weekly Summary Archive */}
      <section className="border-t border-[#DBE3EC] bg-[#F8FAFC] py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#0068B5] uppercase">
                <RefreshCw className="h-3.5 w-3.5" />
                Automated Weekly Log
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0B1F3A]">
                Weekly Summary Feed
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Populated automatically from <span className="font-mono">src/content/weekly/</span>{' '}
                every Monday at 08:00 KST via GitHub Actions and Gemini API.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-amber-600/30 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] text-amber-800">
              <Clock className="h-3.5 w-3.5" />
              Schedule: Mon 08:00 KST
            </div>
          </div>

          <ArticleTable articles={weeklyArticles} caption="Weekly Digests (Auto-Generated)" />
        </div>
      </section>
    </div>
  );
};
