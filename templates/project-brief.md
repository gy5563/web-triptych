# Project Brief: <Project Name>

## 1. Product & Audience
- **Product:** <What it is, core value proposition>
- **Target audience:** <Who uses it and why>
- **Brand voice & tone:** <e.g., calm, technical, editorial, playful, authoritative>
- **Exploration mode:** `<Mode A: 3 Divergent Directions | Mode B: 3 Convergent Layout Executions>`
- **Target viewports:** `desktop` (1440px) + `mobile` (390px) *(or desktop-only if requested)*

## 2. Reference Analysis
Summarize every reference URL, screenshot, or example supplied by the user:
- **Reference 1 (<URL or filename>):**
  - Adopt: <pacing, hierarchy, typographic contrast, surface treatment>
  - Avoid: <clutter, generic patterns, proprietary marks>
- **Reference 2 (<URL or filename>):**
  - Adopt: ...
  - Avoid: ...

## 3. Shared Information Architecture
- **Primary navigation:** <Exact nav links + primary CTA>
- **Footer structure:** <Columns, legal, newsletter/CTA>
- **Global constraints:** <Accessibility target WCAG AA, dark/light requirements, languages, legal/brand locks>

## 4. Supplied Assets
List every file available under `brief/assets/` (relative from `_dev/pages/`: `../../../brief/assets/<file>`):
- `<filename>` — <usage notes>
*(If none supplied, subagents create clean inline SVG wordmarks/icons/diagrams and CSS surfaces; never hotlink fragile external images.)*

## 5. Complete Page Inventory & Real Copy
Every subagent MUST design all pages below with identical numeric prefixes and slugs.

### `01-home` — <Page Title>
- **Primary surface archetype:** <Decide/Learn | Monitor | Operate | Compare | Configure | Explore | Command/Inspect>
- **Goal:** <What the user accomplishes on this page>
- **Required sections & real copy:**
  1. <Section name>: <Exact headline, subcopy, CTA labels, metrics, or data items>
  2. <Section name>: ...

### `02-<page-slug>` — <Page Title>
- **Primary surface archetype:** <Archetype>
- **Goal:** <Goal>
- **Required sections & real copy:**
  1. <Section name>: ...

## 6. Expected PNG Deliverable Matrix
Every variant folder (`variant-1-...`, `variant-2-...`, `variant-3-...`) must output these exact root PNGs:
- `00-style-tile-desktop.png`
- `01-home-desktop.png`, `01-home-mobile.png`
- `02-<page-slug>-desktop.png`, `02-<page-slug>-mobile.png`
