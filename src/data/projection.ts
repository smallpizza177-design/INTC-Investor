export interface ProjectionMarker {
  price: number;
  label: string;
  sublabel?: string;
  align?: 'left' | 'center' | 'right';
  position?: 'top' | 'bottom';
  hollow?: boolean;
}

export interface ProjectionBand {
  id: 'accumulation' | 'base' | 'trim';
  label: string;
  range: string;
  min: number;
  max: number;
  tag: string;
  sourceStatus: '[Official]' | '[Reported]' | '[Estimate]';
  note: string;
  basis: string;
  accent: 'blue' | 'navy' | 'amber';
  markers: ProjectionMarker[];
}

export const PROJECTION_SCALE = {
  min: 40,
  max: 160,
  ticks: [40, 60, 80, 100, 120, 140, 160],
};

export const PROJECTION_META = {
  title: 'My INTC Projection',
  description:
    'A personal reference model built on outlier-adjusted historical correlation factors, foundry order momentum (18A-P, 14A) and financial-statement recognition lag, synthesizing company guidance, Wall Street consensus, bull/bear cases, and overshoot episodes such as the June 2026 ~$140 peak.',
  disciplineNote:
    'This model is for personal research reference only and is not an absolute forecast. I do not treat these bands as certainty—I use them strictly as a discipline framework to trim gradually into overheating and accumulate during undervalued phases.',
  lastUpdated: '2026-12-22',
  methodologyNote:
    'Internal formulas, factor weights, and raw datasets are intentionally undisclosed. Reference bands below reflect external reporting, filings, and consensus data as of Dec 2026.',
};

// Edit only the `range`, `min`, `max`, `note`, `basis`, or `markers` fields below when updating your personal reference bands.
export const PROJECTION_BANDS: ProjectionBand[] = [
  {
    id: 'accumulation',
    label: 'Accumulation Zone',
    range: '$48 – $60',
    min: 48,
    max: 60,
    tag: 'BEAR / FLOOR',
    sourceStatus: '[Reported]',
    note: 'Conservative floor anchored to low-end analyst revisions and post-Q3 2026 drawdown support.',
    basis:
      'S&P Global low $50 (Dec 2026); BofA Neutral cut $60 (Dec 14, 2026); Nov 2026 low $51.28; Apr 2026 close area ~$48.',
    accent: 'blue',
    markers: [
      { price: 50, label: '$50', sublabel: 'S&P Low', align: 'center', position: 'top' },
      { price: 60, label: '$60', sublabel: 'BofA', align: 'center', position: 'bottom' },
    ],
  },
  {
    id: 'base',
    label: 'Base Case',
    range: '$85 – $91',
    min: 85,
    max: 91,
    tag: 'CONSENSUS / CORE',
    sourceStatus: '[Estimate]',
    note: 'Central band synthesizing company guidance (Q4 2026 rev $15.0B–$16.0B, non-GAAP EPS $0.25 [Official]) with Street consensus.',
    basis:
      'TipRanks avg $85.07; S&P Global 48-analyst avg $86.81 (Dec 21, 2026); Zacks 38-analyst avg $90.87 (Dec 18, 2026).',
    accent: 'navy',
    markers: [
      { price: 86.81, label: '$86.81', sublabel: 'S&P Avg', align: 'right', position: 'top' },
      { price: 90.87, label: '$90.87', sublabel: 'Zacks', align: 'left', position: 'bottom' },
    ],
  },
  {
    id: 'trim',
    label: 'Trim / Overshoot Zone',
    range: '$130 – $142+',
    min: 130,
    max: 142.35,
    tag: 'BULL / OVERSHOOT',
    sourceStatus: '[Reported]',
    note: 'Upper band reflecting bull-case analyst assumptions and the June 2026 overheating peak before the Q3 guidance reset.',
    basis:
      'Evercore ISI $131; KeyBanc $140; June 22, 2026 record close $140.94; June 30, 2026 peak $142.35 (Street high $160, Dec 2026).',
    accent: 'amber',
    markers: [
      { price: 131, label: '$131', sublabel: 'Evercore', align: 'right', position: 'top' },
      { price: 140.94, label: '$140.94', sublabel: "Jun '26", align: 'center', position: 'bottom' },
      {
        price: 160,
        label: '$160',
        sublabel: 'High',
        align: 'right',
        position: 'top',
        hollow: true,
      },
    ],
  },
];
