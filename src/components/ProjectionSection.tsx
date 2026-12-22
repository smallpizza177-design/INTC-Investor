import React from 'react';
import { PROJECTION_BANDS, PROJECTION_META, type ProjectionBand } from '../data/projection';
import { StatusBadge } from './StatusBadge';

interface ProjectionSectionProps {
  compact?: boolean;
}

const ACCENT_STYLES: Record<
  ProjectionBand['accent'],
  { bar: string; label: string; value: string }
> = {
  blue: {
    bar: 'border-t-2 border-t-[#0068B5]',
    label: 'text-[#0068B5]',
    value: 'text-[#0B1F3A]',
  },
  navy: {
    bar: 'border-t-2 border-t-[#0B1F3A]',
    label: 'text-[#0B1F3A]',
    value: 'text-[#0B1F3A]',
  },
  amber: {
    bar: 'border-t-2 border-t-amber-600',
    label: 'text-amber-800',
    value: 'text-[#0B1F3A]',
  },
};

export const ProjectionSection: React.FC<ProjectionSectionProps> = ({ compact = false }) => {
  return (
    <section
      aria-label="My INTC Projection"
      className={compact ? 'py-8' : 'border-b border-[#DBE3EC] bg-white py-10'}
    >
      <div
        className={
          compact
            ? 'mx-auto max-w-4xl px-4 sm:px-6 lg:px-8'
            : 'mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'
        }
      >
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <h2 className="text-lg font-bold tracking-tight text-[#0B1F3A]">
              {PROJECTION_META.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {PROJECTION_META.description}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[11px] text-slate-500">
            Updated: {PROJECTION_META.lastUpdated}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROJECTION_BANDS.map((band) => {
            const style = ACCENT_STYLES[band.accent];
            return (
              <div
                key={band.id}
                className={`flex flex-col rounded-[6px] border border-[#DBE3EC] bg-[#F8FAFC] p-5 ${style.bar}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold tracking-wider uppercase ${style.label}`}
                  >
                    {band.label}
                  </span>
                  <StatusBadge label={band.sourceStatus} />
                </div>

                <div className={`mt-2.5 font-mono text-2xl font-bold tracking-tight ${style.value}`}>
                  {band.range}
                </div>

                <div className="mt-1 font-mono text-[10px] font-medium tracking-wider text-slate-500 uppercase">
                  {band.tag}
                </div>

                <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-700">{band.note}</p>

                <div className="mt-3 border-t border-[#DBE3EC] pt-2.5 text-[11px] leading-snug text-slate-500">
                  <span className="font-mono font-semibold text-slate-700">Ref:</span> {band.basis}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 space-y-2 rounded-[4px] border border-[#DBE3EC] bg-[#F4F8FC] px-4 py-3 text-xs leading-relaxed text-slate-700">
          <p>{PROJECTION_META.disciplineNote}</p>
          <p className="font-mono text-[10px] text-slate-500">
            {PROJECTION_META.methodologyNote}
          </p>
        </div>
      </div>
    </section>
  );
};
