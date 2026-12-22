---
id: weekly-2026-12-21
slug: weekly-summary-2026-12-21
category: Weekly Summary
title: "Weekly Research Log: Dec 15 – Dec 21, 2026"
date: 2026-12-21
lastVerified: TBD (Auto-generated)
tone: third-person
tag: WEEKLY
summary: Automated weekly digest format tracking Intel (INTC) news across 18A/14A foundry execution, EMIB packaging, and AI server CPU demand.
keyConclusion: This initial entry demonstrates the automated Monday 08:00 KST weekly summary schema powered by GitHub Actions and Gemini API.
keyMetric: Server CPU supply tightness remained a recurring theme in mid-December 2026 reporting [Reported].
keyRisk: Automated summaries require manual primary-filing verification before updating thesis assumptions.
---

## 1. Signal Summary (Initial Schema Entry)

| Date | Topic | Headline / Development | Impact Area | Status |
| --- | --- | --- | --- | --- |
| 2026-12-14 | Packaging | Trade coverage compared `Intel EMIB-T` and `TSMC CoWoS` for HBM4 accelerators | `EMIB-T` / Foundry | `[Reported]` |
| 2026-12-13 | AI Server CPU | CFO commentary cited sustained server CPU demand alongside GPU inference | `DCAI` / `Xeon 6` | `[Reported]` |
| 2026-12-11 | Supply | Intel noted plans to expand `Granite Rapids` production amid tight supply | `Intel 3` / `Xeon 6` | `[Reported]` |

## 2. Pipeline Status

This file is stored under `src/content/weekly/`. Every Monday at 08:00 KST (`0 23 * * 0` UTC), the GitHub Actions workflow runs `scripts/generate-weekly.mjs`, fetches the prior 7 days of public RSS items, applies `EDITORIAL_GUIDE.md` rules via Gemini API, and commits a new Markdown file here.

The site automatically detects and renders all `.md` files in `src/content/weekly/` via Vite glob imports.

## Watchpoints / Bear Case

- **Unverified automated claims**: All auto-generated weekly entries carry `Last Verified: TBD (Auto-generated)` until checked against SEC filings or Intel IR releases.
- **RSS noise filtering**: Headline aggregators occasionally confuse unrelated tickers or duplicate syndicated wire copy. Manual review remains required for material thesis changes.

## Sources & Verification

- Format schema derived from `EDITORIAL_GUIDE.md`
- Weekly automation workflow: `.github/workflows/weekly-summary.yml`
- Last Verified: `TBD (Auto-generated)`
