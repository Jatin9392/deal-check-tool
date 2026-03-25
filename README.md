# Deal Desk Copilot

An interactive pricing decision tool for B2B industrial suppliers — built to demonstrate how commercial pricing logic can be encoded into a real-time decision-support interface.

🔗 **[Live Demo](https://jatin9392.github.io/deal-check-tool/)**



## What it does

Pricing decisions in B2B sales are often locked in spreadsheets that only the analyst understands. This tool surfaces that logic in real time — so every deal is assessed consistently before it hits the pipeline.

- **Select a deal scenario** — WA Mining Corp, Fulton Hogan, or Cleanaway Ltd
- **Adjust discount % and volume commitment** using live sliders
- **Price waterfall** updates instantly — list price → volume rebate → negotiated discount → freight → net realised
- **Margin band assessment** — Green (Approvable ≥22%), Amber (Escalate 16–22%), Red (Reject <16%)
- **Commercial rationale** changes dynamically based on margin outcome
- **Copy approval summary** — generates a ready-to-send email for the commercial director



## The commercial logic

| Band | Margin | Action |
|------|--------|--------|
| 🟢 Approvable | ≥ 22% | Approve at current terms |
| 🟡 Escalate | 16–22% | Counter-offer or volume uplift required |
| 🔴 Reject | < 16% | Renegotiate — below floor price |



## Tech stack

- React (Vite)
- Pure CSS-in-JS — no UI library
- Deployed via GitHub Pages



## Background

Built as a portfolio project to demonstrate how pricing analysts can move beyond static reporting — encoding commercial judgment into tools that sales teams can use in real time.

The next iteration would connect to live CRM/ERP data so list price, discount ceiling, and floor price pull from actual customer records rather than hardcoded scenarios.
