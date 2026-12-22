import React from 'react';
import { ShieldAlert, BookOpen, CheckSquare } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 rounded-[6px] border border-[#DBE3EC] bg-[#0B1F3A] p-6 text-white">
        <div className="mb-2 inline-flex items-center gap-2 rounded-[4px] border border-[#00C7FD]/40 bg-[#0068B5] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
          About &amp; Disclosure
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">INTC Investor</h1>
        <p className="mt-2 font-mono text-xs text-[#00C7FD]">Long INTC since Q1 2024</p>
      </header>

      {/* Required Disclosure Banner */}
      <section
        aria-label="Disclosure"
        className="mb-8 rounded-[6px] border border-[#0068B5]/40 bg-[#F4F8FC] p-5"
      >
        <div className="mb-2 flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#0B1F3A] uppercase">
          <ShieldAlert className="h-4 w-4 text-[#0068B5]" />
          Disclosure
        </div>
        <p className="text-sm font-medium leading-relaxed text-[#0B1F3A]">
          Disclosure: The author holds a long position in Intel Corporation (INTC). Views are
          strictly personal and not financial advice.
        </p>
      </section>

      {/* Plain First-Person Bio */}
      <section className="article-prose space-y-4">
        <h2>Why I Built This Archive</h2>
        <p>
          I keep this public research log to track Intel Corporation (<code>INTC</code>) with
          discipline. I started my position in Q1 2024. I publish notes in English only to keep
          technical terms, SEC filing quotes, and node names consistent.
        </p>
        <p>
          I do not publish my legal name, employer, or account size. Anonymity keeps the focus on
          verifiable facts, filings, and engineering execution rather than personal credentials.
        </p>

        <h2>Editorial &amp; Verification Standard</h2>
        <p>
          Every note in this archive follows a 2-step workflow defined in{' '}
          <code>EDITORIAL_GUIDE.md</code>: draft first, then run a self-audit and fact-check before
          committing. I separate tone by section: plain first-person on Thesis and About, and dry
          third-person on data notes.
        </p>

        <div className="my-5 overflow-x-auto rounded-[6px] border border-[#DBE3EC]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="border-r border-[#1E3A5F] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Source Label
                </th>
                <th className="px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase">
                  Meaning in This Archive
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#DBE3EC]">
                <td className="border-r border-[#DBE3EC] px-3.5 py-2.5">
                  <StatusBadge label="[Official]" />
                </td>
                <td className="px-3.5 py-2.5 text-[13px] text-slate-800">
                  SEC filings (10-K, 10-Q, 8-K), earnings releases, official press releases, or
                  symposium disclosures.
                </td>
              </tr>
              <tr className="border-b border-[#DBE3EC] bg-[#F8FAFC]">
                <td className="border-r border-[#DBE3EC] px-3.5 py-2.5">
                  <StatusBadge label="[Reported]" />
                </td>
                <td className="px-3.5 py-2.5 text-[13px] text-slate-800">
                  Named trade publications, supply-chain reporting, or analyst notes not confirmed
                  in an SEC filing.
                </td>
              </tr>
              <tr className="border-b border-[#DBE3EC]">
                <td className="border-r border-[#DBE3EC] px-3.5 py-2.5">
                  <StatusBadge label="[Estimate]" />
                </td>
                <td className="px-3.5 py-2.5 text-[13px] text-slate-800">
                  Third-party models, teardown density projections, or derived valuation ratios.
                </td>
              </tr>
              <tr>
                <td className="border-r border-[#DBE3EC] px-3.5 py-2.5">
                  <code className="font-mono text-xs">TBD</code>
                </td>
                <td className="px-3.5 py-2.5 text-[13px] text-slate-800">
                  Unconfirmed data point or pending disclosure. Never replaced with a guessed value.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-xs font-bold text-[#0B1F3A] uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#0068B5]" />
              Scope
            </div>
            <p className="mb-0 text-xs leading-relaxed text-slate-600">
              <code>18A</code> / <code>14A</code> process execution, <code>PowerVia</code> (BSPD),{' '}
              <code>EMIB</code> / <code>EMIB-T</code> packaging, agentic AI server CPU demand, and
              quarterly financial tracking.
            </p>
          </div>
          <div className="rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-xs font-bold text-[#0B1F3A] uppercase">
              <CheckSquare className="h-3.5 w-3.5 text-[#0068B5]" />
              What I Avoid
            </div>
            <p className="mb-0 text-xs leading-relaxed text-slate-600">
              No price targets, no buy/sell calls, no intraday noise, and no fabricated roadmap
              metrics.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-10 rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4 font-mono text-[11px] font-semibold text-[#0B1F3A]">
        Not financial advice. Personal research log.
      </footer>
    </div>
  );
};
