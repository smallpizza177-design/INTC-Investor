# EDITORIAL_GUIDE.md — INTC Investor Research Standards

Every article, data note, and weekly research brief in this repository must follow a strict **2-stage publishing workflow**:

1. **Stage 1 — Draft**: Gather verified facts, primary filings, and dated technical disclosures. Draft the content using the fixed article structure.
2. **Stage 2 — Self-Audit & Fact-Check**: Run the rules in Sections A–D below before committing or publishing. Revise until every violation is removed.

---

## A. Split Tone

- **Analysis & Data Articles** (`Foundry`, `Packaging`, `AI CPU`, `Tracker`, `Weekly Research Brief`):
  - Objective third-person voice.
  - Dry, factual, engineering-datasheet style.
  - No emotion, hype, rhetorical questions, or exclamation marks.
- **About & Thesis Pages**:
  - Plain, restrained first-person (`"I"`).
  - State positioning and assumptions directly without promotional language.

## B. Plain English & AI Cliché Removal

- **Banned phrases** (delete or rewrite immediately):
  - `delve into`, `crucial to note`, `navigating the landscape`, `game-changer`, `paradigm shift`, `in conclusion`, `it is worth noting`, `ever-evolving`, `testament to`, `poised to`, `unlock`, `tapestry`, `robust ecosystem`
- **No generic introductions**: Open directly with the key metric, event, or thesis statement.
- **Sentence length cap**: If a sentence exceeds 20 words, split it into two shorter sentences.
- **Precision over adjectives**: Replace vague adjectives (`strong`, `massive`, `huge`, `significant`) with specific numbers, dates, quarters, or node names (`18A`, `14A`, `EMIB-T`, `Q3 2026`).

## C. Fact-Check & Risk Filter

### 1. Hard Facts Check
- Every number, date, process node milestone (`18A`, `18A-P`, `14A`, `EMIB`, `EMIB-T`, `PowerVia`/BSPD), earnings figure, and customer deal must trace back to an official release, SEC filing, or credible cited report.
- Never fabricate or extrapolate missing numbers. If a value cannot be verified, delete the claim or mark it explicitly as `TBD`.

### 2. Risky / Ambiguous Phrasing Filter
- Remove deterministic or absolute language:
  - Avoid: `will`, `guaranteed`, `certainly`, `inevitable`, `no risk`, `100%`, `unstoppable`, `sure thing`
  - Replace with conditional or neutral wording: `targets`, `is expected to`, `depends on`, `remains subject to`, `management guided`
- Remove investment advice and price targets:
  - Forbidden: `buy`, `sell`, `strong buy`, `easy upside`, `undervalued lock`, `price target of $X`, `free money`
  - Frame valuation strictly through observable multiples, assumptions, and downside conditions.

### 3. Source Status Labeling
Tag every non-obvious figure, timeline, or external claim in prose or tables with one of three status labels:
- `[Official]` — Company press release, SEC filing (10-K/10-Q/8-K), earnings deck, or official technical symposium disclosure.
- `[Reported]` — Named trade publication, analyst note, or supply-chain reporting not formally confirmed in an SEC filing.
- `[Estimate]` — Third-party modeling, teardown estimate, or derived ratio.

## D. Self-Audit Summary

At the end of every manual article edit or content generation task, output a concise **2–3 line Self-Audit Summary** reporting:
1. **AI phrasing / long sentences trimmed**: What clichés were removed or split.
2. **Risky / ambiguous phrasing removed**: Which absolute words or advisory statements were stripped.
3. **Items marked `TBD` or conditional**: Any unverified figures or statements softened to conditional language.

---

## Fixed Article Format

Every published article must contain the following sections in order:
1. **Key Insights Box** (3 concise bullets: Key Conclusion, Key Metric, Key Risk)
2. **Body Analysis & Comparison Table** (Structured Markdown with `[Official]` / `[Reported]` / `[Estimate]` tags)
3. **Watchpoints / Bear Case** (Concrete checkpoints and thesis-invalidation conditions)
4. **Source & Last Verified Date** + Footer Disclaimer: `"Not financial advice. Personal research log."`
