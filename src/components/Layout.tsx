import React, { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { Menu, X, Cpu } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Thesis', to: '/thesis' },
  { label: 'Foundry & Tech', to: '/foundry' },
  { label: 'AI CPU & Spillover', to: '/ai-cpu' },
  { label: 'Valuation & Tracker', to: '/tracker' },
  { label: 'About', to: '/about' },
];

export const Layout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Top accent strip */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0068B5] via-[#0071C5] to-[#00C7FD]" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#1E3A5F] bg-[#0B1F3A] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#00C7FD]/50 bg-[#0068B5] text-white">
              <Cpu className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-sans text-[15px] font-bold tracking-tight text-white">
                INTC <span className="font-normal text-[#00C7FD]">Investor</span>
              </span>
              <span className="mt-0.5 font-mono text-[10px] tracking-widest text-slate-300 uppercase">
                Research Log
              </span>
            </div>
          </Link>

          {/* Desktop nav (5 items) */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'rounded-[4px] px-3 py-2 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#0068B5] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/20 text-slate-200 hover:bg-white/10 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#1E3A5F] bg-[#07162B] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    [
                      'rounded-[4px] px-3 py-2 text-sm font-medium',
                      isActive ? 'bg-[#0068B5] text-white' : 'text-slate-200 hover:bg-white/10',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E3A5F] bg-[#07162B] text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#00C7FD]">INTC</span>
              <span className="text-xs text-slate-400">|</span>
              <span className="text-xs font-medium text-white">INTC Investor Research Archive</span>
            </div>
            <p className="text-xs text-slate-400">
              English-only engineering &amp; semiconductor research log. Source status tagged as{' '}
              <span className="font-mono text-slate-200">[Official]</span>,{' '}
              <span className="font-mono text-slate-200">[Reported]</span>, or{' '}
              <span className="font-mono text-slate-200">[Estimate]</span>.
            </p>
          </div>
          <div className="text-xs sm:text-right">
            <p className="font-mono text-[11px] font-medium text-white">
              Not financial advice. Personal research log.
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 sm:justify-end">
              <span>
                Editorial standard: <span className="font-mono">EDITORIAL_GUIDE.md</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                &middot;
              </span>
              <a
                href="https://ko-fi.com/sjjs_tools"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] text-slate-300 transition-colors hover:text-[#00C7FD] hover:underline"
              >
                Support on Ko-fi &#9749;
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
