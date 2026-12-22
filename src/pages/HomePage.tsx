import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Shield, Cpu, Server, BarChart3 } from 'lucide-react';
import { allArticles, weeklyArticles } from '../lib/content';
import { ArticleTable } from '../components/ArticleTable';
import { StatusBadge } from '../components/StatusBadge';
import { ProjectionSection } from '../components/ProjectionSection';
import { RumorsSection } from '../components/RumorsSection';
import { IntelIndex } from '../components/IntelIndex';
import { TradingViewMiniChart } from '../components/TradingViewMiniChart';
import type { ArticleCategory } from '../types/content';

const KPI_STRIP = [
  { label: 'Q3 2026 Revenue', value: '$16.5B', sub: '+21% YoY', status: '[Official]' },
  { label: 'DCAI Revenue', value: '$7.3B', sub: '+78% YoY', status: '[Official]' },
  { label: 'Q3 GAAP GM', value: '43.0%', sub: 'Q4 Guide: 37.1%', status: '[Official]' },
  { label: 'Cash / Total Debt', value: '$54.0B / $50.1B', sub: 'As of Sep 26, 2026', status: '[Official]' },
  { label: 'INTC P/S (Nov 2026)', value: '5.3x', sub: 'vs AMD 16.4x', status: '[Estimate]' },
];

const PILLARS = [
  {
    icon: Shield,
    title: 'U.S. Foundry Security',
    code: 'GEO / FAB',
    text: 'Domestic leading-edge fabs in Arizona and Oregon offer geographic diversification against East Asian supply concentration.',
    to: '/thesis',
  },
  {
    icon: Cpu,
    title: '18A / 14A & EMIB-T',
    code: 'NODE / PKG',
    text: 'RibbonFET + PowerVia entered HVM in early 2026. 14A targets High-NA EUV. EMIB-T targets HBM4-class scaling.',
    to: '/foundry',
  },
  {
    icon: Server,
    title: 'Agentic AI Server CPU',
    code: 'DCAI / XEON',
    text: 'Sandboxed agentic workflows elevate host CPU core density needs, lifting DCAI revenue 78% YoY in Q3 2026.',
    to: '/ai-cpu',
  },
  {
    icon: BarChart3,
    title: 'Valuation & Tracker',
    code: 'LOG / KPI',
    text: 'Tracking quarterly guidance vs. actuals, balance sheet liquidity, external foundry bookings, and weekly news.',
    to: '/tracker',
  },
];

const FILTER_OPTIONS: Array<'All' | ArticleCategory> = [
  'All',
  'Thesis',
  'Foundry & Tech',
  'AI CPU & Spillover',
  'Valuation & Tracker',
  'Weekly Research Brief',
];

export const HomePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ArticleCategory>('All');
  const [query, setQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allArticles.filter((article) => {
      const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.tag.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div>
      {/* Deep Navy Datasheet Hero */}
      <section className="datasheet-grid-bg border-b border-[#1E3A5F] bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-[4px] border border-[#00C7FD]/40 bg-[#0068B5]/30 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#00C7FD] uppercase">
                NASDAQ: INTC &middot; Research Archive
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                INTC Investor
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-300">
                Structured research log tracking Intel&apos;s foundry execution (
                <span className="font-mono text-white">18A</span>/
                <span className="font-mono text-white">14A</span>),{' '}
                <span className="font-mono text-white">EMIB</span> packaging, agentic AI server CPU
                demand, and valuation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/thesis"
                className="inline-flex items-center gap-2 rounded-[4px] bg-[#0068B5] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0071C5]"
              >
                Read Core Thesis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/quarterly"
                className="inline-flex items-center gap-2 rounded-[4px] border border-[#00C7FD]/40 bg-[#07162B] px-4 py-2.5 text-sm font-medium text-[#00C7FD] transition-colors hover:bg-[#0068B5]/30"
              >
                Quarterly Deep Dive
              </Link>
              <Link
                to="/tracker"
                className="inline-flex items-center gap-2 rounded-[4px] border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Earnings &amp; Weekly Briefs
              </Link>
            </div>
          </div>

          {/* Thesis Index Gauge + TradingView Mini Chart */}
          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
            <IntelIndex />
            <TradingViewMiniChart symbol="NASDAQ:INTC" />
          </div>

          {/* KPI Strip */}
          <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-[6px] border border-[#1E3A5F] bg-[#1E3A5F] sm:grid-cols-2 lg:grid-cols-5">
            {KPI_STRIP.map((kpi) => (
              <div key={kpi.label} className="bg-[#07162B] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                    {kpi.label}
                  </span>
                </div>
                <div className="mt-1.5 font-mono text-lg font-bold text-white">{kpi.value}</div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#00C7FD]">{kpi.sub}</span>
                  <span className="font-mono text-[10px] text-slate-400">{kpi.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Research Pillars */}
      <section className="border-b border-[#DBE3EC] bg-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-mono text-xs font-bold tracking-wider text-[#0B1F3A] uppercase">
              Research Framework &mdash; Four Pillars
            </h2>
            <span className="font-mono text-[11px] text-slate-500">
              {allArticles.length} Published Notes &middot; {weeklyArticles.length} Weekly{' '}
              {weeklyArticles.length === 1 ? 'Brief' : 'Briefs'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.title}
                  to={pillar.to}
                  className="group flex flex-col rounded-[6px] border border-[#DBE3EC] bg-white p-4 transition-colors hover:border-[#0068B5]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#0068B5]/20 bg-[#F4F8FC] text-[#0068B5]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                      {pillar.code}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1F3A] group-hover:text-[#0068B5]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                    {pillar.text}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0068B5]">
                    Inspect
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Personal Projection Model */}
      <ProjectionSection />

      {/* Archive Index Table */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#0B1F3A]">Research Archive</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              All entries reviewed against <span className="font-mono">EDITORIAL_GUIDE.md</span>{' '}
              with <StatusBadge label="[Official]" /> <StatusBadge label="[Reported]" />{' '}
              <StatusBadge label="[Estimate]" /> tagging.
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter notes (e.g. 18A, EMIB)"
              className="w-full rounded-[4px] border border-[#DBE3EC] bg-white py-2 pr-3 pl-8 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0068B5] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={[
                'rounded-[4px] border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors',
                selectedCategory === cat
                  ? 'border-[#0068B5] bg-[#0068B5] text-white'
                  : 'border-[#DBE3EC] bg-white text-slate-700 hover:border-[#0068B5]/50 hover:text-[#0068B5]',
              ].join(' ')}
            >
              {cat}
            </button>
          ))}
        </div>

        <ArticleTable articles={filteredArticles} />
      </section>

      {/* Market Chatter / Unverified Rumors */}
      <RumorsSection />
    </div>
  );
};
