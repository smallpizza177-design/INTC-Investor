import React from 'react';
import {
  PROJECTION_BANDS,
  PROJECTION_META,
  PROJECTION_SCALE,
  type ProjectionBand,
} from '../data/projection';
import { StatusBadge } from './StatusBadge';

interface ProjectionSectionProps {
  compact?: boolean;
}

const ACCENT_STYLES: Record<
  ProjectionBand['accent'],
  {
    bar: string;
    label: string;
    value: string;
    bandBg: string;
    bandBorder: string;
    dot: string;
    hollowDot: string;
  }
> = {
  blue: {
    bar: 'border-t-2 border-t-[#0068B5]',
    label: 'text-[#0068B5]',
    value: 'text-[#0B1F3A]',
    bandBg: 'bg-[#0068B5]/15',
    bandBorder: 'border-[#0068B5]',
    dot: 'bg-[#0068B5]',
    hollowDot: 'border-[#0068B5] bg-white',
  },
  navy: {
    bar: 'border-t-2 border-t-[#0B1F3A]',
    label: 'text-[#0B1F3A]',
    value: 'text-[#0B1F3A]',
    bandBg: 'bg-[#0B1F3A]/12',
    bandBorder: 'border-[#0B1F3A]',
    dot: 'bg-[#0B1F3A]',
    hollowDot: 'border-[#0B1F3A] bg-white',
  },
  amber: {
    bar: 'border-t-2 border-t-amber-600',
    label: 'text-amber-800',
    value: 'text-[#0B1F3A]',
    bandBg: 'bg-amber-500/15',
    bandBorder: 'border-amber-600',
    dot: 'bg-amber-600',
    hollowDot: 'border-amber-600 bg-white',
  },
};

function toPercent(price: number): number {
  const { min, max } = PROJECTION_SCALE;
  const clamped = Math.max(min, Math.min(max, price));
  return ((clamped - min) / (max - min)) * 100;
}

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

        {/* Static Price Band Chart */}
        <div className="mb-5 overflow-hidden rounded-[6px] border border-[#DBE3EC] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DBE3EC] bg-[#F8FAFC] px-4 py-2.5">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0B1F3A] uppercase">
              Reference Price Bands ($40 &ndash; $160)
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0068B5]" />
                Reference Point
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full border border-amber-600 bg-white" />
                Street High Outlier
              </span>
            </div>
          </div>

          <div className="overflow-x-auto px-4 pt-5 pb-4">
            <div className="min-w-[580px]">
              {/* Chart Canvas */}
              <div className="relative">
                {/* Vertical Gridlines */}
                <div className="pointer-events-none absolute inset-y-0 right-0 left-[168px]">
                  {PROJECTION_SCALE.ticks.map((tick) => {
                    const leftPct = toPercent(tick);
                    return (
                      <div
                        key={tick}
                        className="absolute top-0 bottom-0 border-l border-dashed border-[#E2E8F0]"
                        style={{ left: `${leftPct}%` }}
                      />
                    );
                  })}
                </div>

                {/* Combined Overview Track */}
                <div className="relative mb-3 grid grid-cols-[168px_1fr] items-center">
                  <div className="pr-3 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    All Zones
                  </div>
                  <div className="relative h-6 rounded-[4px] border border-[#DBE3EC] bg-[#F8FAFC]">
                    {PROJECTION_BANDS.map((band) => {
                      const style = ACCENT_STYLES[band.accent];
                      const left = toPercent(band.min);
                      const width = Math.max(toPercent(band.max) - left, 1.5);
                      return (
                        <div
                          key={band.id}
                          title={`${band.label}: ${band.range}`}
                          className={`absolute top-1 bottom-1 rounded-[3px] border ${style.bandBg} ${style.bandBorder}`}
                          style={{ left: `${left}%`, width: `${width}%` }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Individual Scenario Tracks with Markers */}
                <div className="divide-y divide-[#EEF2F6]">
                  {PROJECTION_BANDS.map((band) => {
                    const style = ACCENT_STYLES[band.accent];
                    const left = toPercent(band.min);
                    const width = Math.max(toPercent(band.max) - left, 1.5);
                    return (
                      <div
                        key={band.id}
                        className="relative grid grid-cols-[168px_1fr] items-center py-4"
                      >
                        <div className="pr-3">
                          <div
                            className={`font-mono text-[11px] font-semibold uppercase ${style.label}`}
                          >
                            {band.label}
                          </div>
                          <div className="font-mono text-xs font-bold text-[#0B1F3A]">
                            {band.range}
                          </div>
                        </div>

                        <div className="relative h-14">
                          {/* Track Baseline */}
                          <div className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 bg-[#E2E8F0]" />

                          {/* Shaded Range Band */}
                          <div
                            className={`absolute top-1/2 h-5 -translate-y-1/2 rounded-[3px] border ${style.bandBg} ${style.bandBorder}`}
                            style={{ left: `${left}%`, width: `${width}%` }}
                          />

                          {/* Extended dashed connector to Street High ($160) on Trim track */}
                          {band.id === 'trim' && (
                            <div
                              className="absolute top-1/2 h-0 -translate-y-1/2 border-t border-dashed border-amber-500/80"
                              style={{
                                left: `${toPercent(band.max)}%`,
                                width: `${toPercent(160) - toPercent(band.max)}%`,
                              }}
                            />
                          )}

                          {/* Key Reference Dots & Short Labels */}
                          {band.markers.map((marker) => {
                            const markerLeft = toPercent(marker.price);
                            const isTop = marker.position !== 'bottom';
                            const alignClass =
                              marker.align === 'left'
                                ? 'translate-x-0 text-left'
                                : marker.align === 'right'
                                  ? '-translate-x-full text-right'
                                  : '-translate-x-1/2 text-center';
                            return (
                              <div
                                key={`${band.id}-${marker.price}`}
                                className="absolute top-0 bottom-0"
                                style={{ left: `${markerLeft}%` }}
                              >
                                <div
                                  className={[
                                    'absolute top-1/2 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-xs',
                                    marker.hollow
                                      ? style.hollowDot
                                      : `${style.dot} border-white`,
                                  ].join(' ')}
                                />
                                <div
                                  className={[
                                    'absolute left-0 whitespace-nowrap font-mono leading-tight',
                                    isTop ? 'top-0' : 'bottom-0',
                                    alignClass,
                                  ].join(' ')}
                                >
                                  <span className="text-[10px] font-bold text-[#0B1F3A]">
                                    {marker.label}
                                  </span>
                                  {marker.sublabel && (
                                    <span className="ml-1 text-[9px] text-slate-500">
                                      {marker.sublabel}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Tick Labels */}
                <div className="mt-1 grid grid-cols-[168px_1fr] border-t border-[#CBD5E1] pt-2">
                  <div className="pr-3 font-mono text-[10px] text-slate-400">
                    USD / Share
                  </div>
                  <div className="relative h-4">
                    {PROJECTION_SCALE.ticks.map((tick, idx) => {
                      const leftPct = toPercent(tick);
                      const align =
                        idx === 0
                          ? 'translate-x-0'
                          : idx === PROJECTION_SCALE.ticks.length - 1
                            ? '-translate-x-full'
                            : '-translate-x-1/2';
                      return (
                        <span
                          key={tick}
                          className={`absolute top-0 font-mono text-[10px] font-medium text-slate-500 ${align}`}
                          style={{ left: `${leftPct}%` }}
                        >
                          ${tick}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-[#EEF2F6] bg-[#F8FAFC] px-4 py-1.5 font-mono text-[10px] text-slate-500 sm:hidden">
            Swipe horizontally to view full $40 &ndash; $160 scale.
          </div>
        </div>

        {/* 3 Fixed Scenario Cards */}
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
