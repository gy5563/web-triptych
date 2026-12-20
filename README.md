# Web Triptych

An Agent Skill for **Hermes Agent** (and any Agent Skills-compatible runtime) that orchestrates a **coordinator + 3 parallel subagents** web design sprint.

Given a user's references, mood inspiration, and site content, the coordinator packages a shared project brief and 3 distinct design directions, dispatches 3 independent subagents in parallel to build real semantic HTML + CSS prototypes, and renders lossless `@2x` PNG mockups into 3 clean side-by-side review folders — complete with developer-ready `_dev/` handoff bundles.

## Why Web Triptych?

- **3 genuinely distinct directions in parallel:** One coordinator writes concrete hex palettes, typography pairings, spacing/radii scales, and page surface archetypes before spawning 3 isolated subagents concurrently.
- **Real HTML + CSS rendered via headless Chromium (never diffusion images):** Guarantees crisp typography, legible real copy, consistent navigation/footer across every page, and exact responsive breakpoints (`1440px` desktop + `390px` mobile at `@2x`).
- **Zero-dependency concurrent renderer:** [`scripts/render_mockups.mjs`](scripts/render_mockups.mjs) uses Node.js >= 22 built-in `WebSocket` and `fetch` over raw CDP with ephemeral ports and isolated temp profiles, so all 3 subagents render safely in parallel without collisions or `npm install`.
- **Review-ready root + dev-ready `_dev/` bundle:** Top-level folders contain only crisp PNGs for visual review (Finder Quick Look, Figma, multimodal inspection); `_dev/` stores `DESIGN.md` (Google DESIGN.md format), `tokens.css`, `pages/*.html`, and `manifest.json` audit metrics (`consoleErrors`, `brokenImages`, `horizontalOverflow`).

## Output Structure

```text
<output_root>/
├── brief/
│   ├── PROJECT_BRIEF.md          # Shared product context, sitemap, full copy, constraints
│   ├── DESIGN_DIRECTIONS.md      # 3 packaged design directions (palette, type, layout)
│   └── assets/                   # Copied brand logos / photography (if supplied)
├── variant-1-<slug>/             # Subagent 1 review folder
│   ├── 00-style-tile-desktop.png
│   ├── 01-home-desktop.png
│   ├── 01-home-mobile.png
│   ├── ...
│   └── _dev/
│       ├── DESIGN.md             # Formal token specification
│       ├── tokens.css            # Shared CSS custom properties
│       ├── manifest.json         # Automated render & layout audit
│       └── pages/                # Source HTML files
├── variant-2-<slug>/             # Subagent 2 review folder (identical filename set)
└── variant-3-<slug>/             # Subagent 3 review folder (identical filename set)
```

## Prerequisites

- **Node.js >= 22** (built-in `WebSocket` and `fetch`)
- **Chrome, Chromium, Edge, Brave, or Playwright Chromium** installed locally (auto-discovered, or override via `CHROME_BIN`)

## Installation

### Hermes Agent CLI

Install via direct URL (fetches `SKILL.md` and all referenced templates, references, and scripts):

```bash
hermes skills install https://raw.githubusercontent.com/gy5563/web-triptych/main/SKILL.md --category creative
```

Or via GitHub identifier:

```bash
hermes skills install gy5563/web-triptych/ --category creative
```

### Manual Clone (Hermes Agent)

```bash
git clone https://github.com/gy5563/web-triptych.git ~/.hermes/skills/creative/web-triptych
```

### Agent Skills CLI (`skills.sh`)

```bash
npx skills add gy5563/web-triptych
```

## Repository Contents

| Path | Purpose |
| --- | --- |
| [`SKILL.md`](SKILL.md) | 4-phase coordinator workflow, output contract, verification gates, and pitfalls |
| [`templates/project-brief.md`](templates/project-brief.md) | Shared product brief, sitemap, and filename matrix template |
| [`templates/design-directions.md`](templates/design-directions.md) | 3-variant design system & surface archetype specification template |
| [`references/subagent-brief-template.md`](references/subagent-brief-template.md) | Self-contained prompt template for parallel subagent execution |
| [`scripts/render_mockups.mjs`](scripts/render_mockups.mjs) | Zero-dependency headless Chrome/Chromium CDP `@2x` PNG renderer & audit script |

## Standalone Renderer Usage

You can also run the renderer directly on any folder of static HTML pages:

```bash
node scripts/render_mockups.mjs \
  --pages-dir ./variant-1/_dev/pages \
  --out-dir ./variant-1 \
  --manifest ./variant-1/_dev/manifest.json \
  --viewports desktop,mobile
```

## License

[MIT](LICENSE)
