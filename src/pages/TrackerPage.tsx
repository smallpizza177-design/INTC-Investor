import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, FileSpreadsheet, FileText } from 'lucide-react';
import { getArticlesByCategory, weeklyArticles } from '../lib/content';
import { QUARTERLY_REPORTS } from '../data/quarterly';
import { ArticleView } from '../components/ArticleView';
import { ArticleTable } from '../components/ArticleTable';
import { ProjectionSection } from '../components/ProjectionSection';
import { RumorsSection } from '../components/RumorsSection';

export const TrackerPage: React.FC = () => {
  const trackerNotes = getArticlesByCategory('Valuation & Tracker');
  const primaryTracker = trackerNotes[0];
  const latestQuarter = QUARTERLY_REPORTS[0];

  return (
    <div>
      {/* Quarterly Deep Dive Link Banner */}
      <div className="border-b border-[#DBE3EC] bg-[#F4F8FC]">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#0068B5]" />
            <div>
              <div className="font-mono text-[11px] font-bold tracking-wider text-[#0068B5] uppercase">
                Quarterly Earnings Deep Dive
              </div>
              <p className="mt-0.5 text-xs text-slate-700">
                {latestQuarter
                  ? `Latest archive: ${latestQuarter.quarter} — ${latestQuarter.headline}`
                  : 'Full segment breakdown, call takeaways, and projection check.'}
              </p>
            </div>
          </div>
          <Link
            to="/quarterly"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] bg-[#0068B5] px-3 py-2 font-mono text-xs font-semibold text-white transition-colors hover:bg-[#0071C5]"
          >
            Open Archive
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Primary Earnings & Milestone Tracker */}
      {primaryTracker && <ArticleView article={primaryTracker} />}

      {/* Personal Projection Model */}
      <div className="border-t border-[#DBE3EC] bg-white">
        <ProjectionSection compact />
      </div>

      {/* Weekly Research Brief Archive */}
      <section className="border-t border-[#DBE3EC] bg-[#F8FAFC] py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#0068B5] uppercase">
                <FileText className="h-3.5 w-3.5" />
                INTC Research Notes
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0B1F3A]">
                Weekly Research Briefs
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Chronological field notes covering foundry execution, advanced packaging, server
                CPU demand, and primary disclosures.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#0068B5]/25 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#0B1F3A]">
              <Calendar className="h-3.5 w-3.5 text-[#0068B5]" />
              Cadence: Weekly
            </div>
          </div>

          <ArticleTable
            articles={weeklyArticles}
            caption="Weekly Research Brief Archive"
            pageSize={5}
          />
        </div>
      </section>

      {/* Market Chatter / Unverified Rumors */}
      <div className="border-t border-[#DBE3EC] bg-white">
        <RumorsSection compact />
      </div>
    </div>
  );
};
