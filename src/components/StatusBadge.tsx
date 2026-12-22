import React from 'react';

interface StatusBadgeProps {
  label: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label }) => {
  const normalized = label.replace(/[\[\]]/g, '').trim().toLowerCase();

  if (normalized === 'official') {
    return (
      <span className="inline-flex items-center rounded-[4px] border border-[#0068B5]/30 bg-[#0068B5]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-[#0068B5]">
        [Official]
      </span>
    );
  }

  if (normalized === 'reported') {
    return (
      <span className="inline-flex items-center rounded-[4px] border border-amber-600/30 bg-amber-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-amber-800">
        [Reported]
      </span>
    );
  }

  if (normalized === 'estimate') {
    return (
      <span className="inline-flex items-center rounded-[4px] border border-slate-400/50 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-slate-700">
        [Estimate]
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-[4px] border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
      {label}
    </span>
  );
};
