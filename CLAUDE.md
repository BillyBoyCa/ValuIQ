# ValuIQ — Claude Code Guide

## Project Overview

ValuIQ is an AI-powered business valuation tool for Canadian SMEs. Users enter financial data through a multi-step questionnaire; Claude generates a detailed valuation report with methodology explanations, risk factors, and a range estimate. A marketplace allows users to list their business for sale.

## Tech Stack

- **React 18** + **Vite 6** (ES modules, port 3000)
- Single-file component architecture — all UI lives in `src/App.jsx`
- Inline styles via a shared theme constant `C` (no CSS files, no UI library)
- **Claude API** (`claude-sonnet-4-6`) called directly from the browser via `fetch` to `https://api.anthropic.com/v1/messages`
- Google Fonts: Cormorant Garamond (display) + DM Sans (body)
- Canadian market: provinces, CAD currency, Canadian business context

## Dev Commands

```bash
npm install          # first time setup
npm run dev          # start dev server at http://localhost:3000
npm run build        # production build to dist/
npm run preview      # preview production build
```

## Project Structure

```
ValueIQ/
├── src/
│   ├── App.jsx          # entire application — all components here
│   └── main.jsx         # React root mount
├── index.html           # entry point, loads Google Fonts
├── vite.config.js
├── package.json
├── .gitignore
└── CLAUDE.md
```

## Architecture: Pages & State

The root `ValuIQ` component manages a `page` state string and routes between views:

| `page` value    | Component        | Purpose |
|-----------------|-----------------|---------|
| `'landing'`     | `Landing`        | Hero / CTA |
| `'questionnaire'` | `Questionnaire` | Multi-step financial input form |
| `'generating'`  | `Generating`     | Loading screen while Claude runs |
| `'report'`      | `Report`         | Full AI valuation report |
| `'list'`        | `ListBusiness`   | Form to list business on marketplace |
| `'marketplace'` | `Marketplace`    | Browse listed businesses |

## Key Data Structures

### Industry + Valuation Methods
Each industry in `INDUSTRIES` maps to a prioritized list of valuation methods:
- `sde` — Seller's Discretionary Earnings (owner-operated SMEs < $5M)
- `ebitda` — Normalized EBITDA multiple
- `revenue` — Gross revenue multiple
- `arr` — Annual Recurring Revenue (SaaS/subscriptions)
- `dcf` — Discounted Cash Flow
- `asset` — Net tangible asset value (asset-heavy firms)

### Report Object (passed from Questionnaire → Report)
```js
{
  formData: { ...all questionnaire fields },
  content: "...",          // raw markdown-ish from Claude
  parsedSections: [...],   // structured sections array
  valuation: { low, mid, high, method, score }
}
```

## Theme System

All colors live in the `C` constant at the top of `App.jsx`:
```js
const C = {
  bg: '#080808', card: '#111111', card2: '#161616', input: '#1A1A1A',
  border: '#222222', borderL: '#2C2C2C',
  gold: '#C9A84C', goldD: '#8A6E32', goldL: '#E0C070',
  text: '#EDE9E3', muted: '#6E6C66', mutedL: '#9E9C96',
  green: '#4CA87A', red: '#D95555', blue: '#5588D4',
}
```

Do not introduce external CSS files or a CSS-in-JS library. Extend `C` for new colors.

## Reusable UI Primitives (defined in App.jsx)

| Component  | Purpose |
|------------|---------|
| `Field`    | Form field wrapper with label + optional hint |
| `Input`    | Styled `<input>` |
| `Sel`      | Styled `<select>` |
| `Textarea` | Styled `<textarea>` |
| `Btn`      | Button with `primary` / `ghost` / `danger` variants |
| `Card`     | Surface container |
| `Badge`    | Inline colored tag |
| `Heading`  | Display text |
| `Gold`     | Inline gold-colored span |
| `Mono`     | Monospace span |
| `Divider`  | Horizontal rule |
| `ScoreGauge` | Semicircular gauge for valuation confidence score |
| `ValuBar`  | Low/mid/high valuation range bar |

## Claude API Integration

The questionnaire builds a detailed prompt and POSTs to the Anthropic API. Key implementation notes:
- API key entered by user at runtime (stored in component state, never persisted)
- Model: `claude-sonnet-4-6`
- The prompt instructs Claude to return structured valuation data in a parseable format
- Response is parsed into sections for the Report component

## Formatting Utilities

```js
fmt(n)      // $1.25M or $840K
fmtFull(n)  // $1,250,000 (en-CA locale)
pct(n)      // 12.5%
```

## Seed Data

`SEED` contains 3 sample listings (HVAC company, B2B SaaS, diagnostic clinic) so the marketplace is never empty on first load. These are in-memory only — no persistence layer yet.

## Coding Conventions

- All components are co-located in `src/App.jsx` — keep this single-file pattern until the file exceeds ~2000 lines
- Inline styles everywhere; use the `C` theme object for all color references
- No comments unless the logic is genuinely non-obvious
- No TypeScript — plain JSX
- Currency is always CAD; use `en-CA` locale for formatting
- Provinces are the 13 Canadian provinces/territories defined in `PROVINCES`

## Environment

No `.env` file needed for local dev — the Claude API key is entered by the user in the UI. If adding server-side features later, use `.env.local` (gitignored).

## GitHub

Repo: https://github.com/BillyBoyCa/ValuIQ  
Branch: `main`
