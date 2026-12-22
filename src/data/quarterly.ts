import rawQuarterly from './quarterly.json';

export type SourceLabel = '[Official]' | '[Reported]' | '[Estimate]';

export interface QuarterlyMetricRow {
  metric: string;
  guidance: string;
  actual: string;
  nextQuarter: string;
  verdict: 'Beat' | 'Miss' | 'In-Line' | 'N/A';
  status: SourceLabel;
}

export interface QuarterlySegment {
  name: string;
  revenue: string;
  change: string;
  commentary: string;
  status: SourceLabel;
}

export interface CallTakeaway {
  topic: string;
  detail: string;
  status: SourceLabel;
}

export interface QuarterlySource {
  title: string;
  outlet: string;
  date: string;
  url?: string;
  sourceUrl?: string;
  status: SourceLabel;
}

export interface QuarterlyReport {
  id: string;
  quarter: string;
  periodEnded: string;
  releaseDate: string;
  publishedAt: string;
  headline: string;
  summary: string;
  overallVerdict: string;
  qualityGate: {
    passed: boolean;
    checkedAt: string;
    notes: string;
  };
  metrics: QuarterlyMetricRow[];
  segments: QuarterlySegment[];
  callTakeaways: CallTakeaway[];
  valuationCheck: {
    referencePriceNote: string;
    bandAssessment: string;
    rationale: string;
    watchpoints: string[];
  };
  sources: QuarterlySource[];
}

export const QUARTERLY_REPORTS: QuarterlyReport[] = [...(rawQuarterly as QuarterlyReport[])].sort(
  (a, b) => b.id.localeCompare(a.id),
);
