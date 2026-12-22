import rawRumors from './rumors.json';

export type RumorStatus = 'Unverified' | 'Tracking' | 'Debunked' | 'Confirmed';

export interface RumorItem {
  id: string;
  date: string;
  source: string;
  claim: string;
  status: RumorStatus;
  url?: string;
  sourceUrl?: string;
}

export const RUMORS_META = {
  title: 'Market Chatter / Unverified Rumors',
  notice:
    'This log simply records unverified market rumors and social media mentions. Entries are not used as an investment basis prior to official confirmation.',
};

// Entries live in src/data/rumors.json and are sorted newest-first for display.
export const RUMOR_ITEMS: RumorItem[] = [...(rawRumors as RumorItem[])].sort((a, b) =>
  b.date.localeCompare(a.date),
);
