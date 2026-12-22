export type ArticleCategory =
  | 'Thesis'
  | 'Foundry & Tech'
  | 'AI CPU & Spillover'
  | 'Valuation & Tracker'
  | 'Weekly Research Brief';

export interface ArticleFrontmatter {
  id: string;
  slug: string;
  category: ArticleCategory;
  title: string;
  date: string;
  lastVerified: string;
  tone: 'first-person' | 'third-person';
  tag: string;
  summary: string;
  keyConclusion: string;
  keyMetric: string;
  keyRisk: string;
  whatChanged?: string[];
  sourceUrl?: string;
}

export interface Article extends ArticleFrontmatter {
  body: string;
  isWeekly: boolean;
  sourceFile: string;
}
