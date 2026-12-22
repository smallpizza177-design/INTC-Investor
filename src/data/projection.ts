export interface ProjectionBand {
  id: 'accumulation' | 'base' | 'trim';
  label: string;
  range: string;
  note: string;
  accent: 'blue' | 'navy' | 'amber';
}

export const PROJECTION_META = {
  title: 'My INTC Projection',
  description:
    'A personal projection model built from the core indicators most closely correlated with Intel execution.',
  disciplineNote:
    'This model is for personal research reference only and is not an absolute forecast. I do not treat these levels as certainty; I use them as a discipline framework to trim gradually into overheating and accumulate during undervalued phases.',
  lastUpdated: 'TBD',
};

// Edit only the `range` values below when updating your personal model.
export const PROJECTION_BANDS: ProjectionBand[] = [
  {
    id: 'accumulation',
    label: 'Accumulation Zone',
    range: 'TBD',
    note: 'Gradual addition band during sentiment drawdowns.',
    accent: 'blue',
  },
  {
    id: 'base',
    label: 'Base Case',
    range: 'TBD',
    note: 'Central operating band under baseline execution.',
    accent: 'navy',
  },
  {
    id: 'trim',
    label: 'Trim / Overshoot Zone',
    range: 'TBD',
    note: 'Staged trim band if pricing decouples from fundamentals.',
    accent: 'amber',
  },
];
