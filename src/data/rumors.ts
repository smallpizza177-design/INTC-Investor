export type RumorStatus = 'Unverified' | 'Tracking' | 'Debunked' | 'Confirmed';

export interface RumorItem {
  id: string;
  date: string;
  source: string;
  claim: string;
  status: RumorStatus;
}

export const RUMORS_META = {
  title: 'Market Chatter / Unverified Rumors',
  notice:
    'This log simply records unverified market rumors and social media mentions. Entries are not used as an investment basis prior to official confirmation.',
};

// Add new entries at the top of the list (newest first).
// Example template for social media entries:
// {
//   id: 'rumor-YYYY-MM-DD-01',
//   date: 'YYYY-MM-DD',
//   source: 'X (@handle)',
//   claim: 'One- to two-line summary of the claim.',
//   status: 'Unverified', // 'Unverified' | 'Tracking' | 'Debunked' | 'Confirmed'
// },
export const RUMOR_ITEMS: RumorItem[] = [
  {
    id: 'rumor-2026-12-17-toray',
    date: '2026-12-17',
    source: 'Trade Media / Supply-Chain Reports',
    claim: 'Intel reportedly engaged Toray for bespoke AI-packaging bonding equipment.',
    status: 'Tracking',
  },
  {
    id: 'rumor-2026-12-16-tpu-v10',
    date: '2026-12-16',
    source: 'Wccftech / Supply-Chain Reports',
    claim: 'Google TPU v10 reportedly evaluated mixing Intel EMIB with TSMC CoWoS packaging.',
    status: 'Unverified',
  },
  {
    id: 'rumor-2026-10-15-foundry-customers',
    date: '2026-10-15',
    source: 'BigGo / Industry Chatter',
    claim:
      'Market commentary speculated on potential future 18A-P or 14A foundry deals with Apple, Nvidia, or Broadcom.',
    status: 'Unverified',
  },
  {
    id: 'rumor-2026-10-09-gfhk-roadmap',
    date: '2026-10-09',
    source: 'GFHK Note (circulated via X / NotebookCheck)',
    claim:
      'Circulated customer roadmap listed Amazon, Google, Qualcomm, Microsoft, and Nvidia as potential external foundry customers.',
    status: 'Unverified',
  },
];
