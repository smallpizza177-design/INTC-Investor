import React from 'react';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 rounded-[6px] border border-[#DBE3EC] bg-[#0B1F3A] p-6 text-white">
        <div className="font-mono text-[11px] font-semibold tracking-wider text-[#00C7FD] uppercase">
          About &middot; Personal Note
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
          An Individual Investor Watching Intel
        </h1>
        <p className="mt-2 font-mono text-xs text-slate-300">
          South Korea &middot; Long <span className="text-white">INTC</span> since Q1 2024
        </p>
      </header>

      {/* Concise One-Screen Essay */}
      <div className="space-y-7 text-[15px] leading-relaxed text-slate-800">
        <section>
          <h2 className="mb-2 font-mono text-[11px] font-bold tracking-wider text-[#0068B5] uppercase">
            01 &mdash; Who I Am
          </h2>
          <p>
            I&apos;m an individual investor based in South Korea, quietly tracking Intel Corporation
            (<code className="rounded-[4px] border border-[#DBE3EC] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px] text-[#0B1F3A]">INTC</code>).
            I don&apos;t publish my name, employer, or account size—I&apos;d rather let the notes and
            the numbers speak for themselves.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[11px] font-bold tracking-wider text-[#0068B5] uppercase">
            02 &mdash; Why I Built This
          </h2>
          <p>
            I&apos;m not trying to be a Wall Street analyst. I built this site for myself: a simple,
            organized archive where I can check Intel&apos;s news,{' '}
            <code className="rounded-[4px] border border-[#DBE3EC] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px] text-[#0B1F3A]">18A</code>/
            <code className="rounded-[4px] border border-[#DBE3EC] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px] text-[#0B1F3A]">14A</code>{' '}
            foundry progress, and valuation reference bands at a glance—without getting shaken by
            daily headlines.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[11px] font-bold tracking-wider text-[#0068B5] uppercase">
            03 &mdash; Personal Conviction
          </h2>
          <div className="rounded-[6px] border border-[#0068B5]/30 bg-[#F4F8FC] px-5 py-4">
            <p className="text-[15px] leading-relaxed text-[#0B1F3A]">
              Personally, I hope Intel reaches{' '}
              <span className="font-mono font-bold text-[#0068B5]">$200</span> over the long
              run—and I believe it can get there if execution stays on track. That&apos;s simply my
              own conviction, not a formal price target.
            </p>
          </div>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[11px] font-bold tracking-wider text-[#0068B5] uppercase">
            04 &mdash; Staying Patient
          </h2>
          <p>
            There is always plenty of noise around Intel, both bullish and bearish. Most of it fades
            away with time, and I believe time works in favor of patient execution.
          </p>
          <p className="mt-3 text-slate-600">
            Not financial advice, just my personal conviction &mdash; I&apos;m staying patient and
            holding <code className="rounded-[4px] border border-[#DBE3EC] bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px] text-[#0B1F3A]">INTC</code> for the long run.
          </p>
        </section>
      </div>

      {/* Disclosure Footer */}
      <footer className="mt-10 rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-slate-600">
        <p className="font-medium text-[#0B1F3A]">
          Disclosure: The author holds a long position in Intel Corporation (INTC). Views are
          strictly personal and not financial advice.
        </p>
      </footer>
    </div>
  );
};
