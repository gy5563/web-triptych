<div align="center">

<img src="./assets/icon.png" width="72" height="72" alt="Web Triptych logo" />

# Web Triptych

**Design three distinct website directions in parallel with AI agents.**

An Agent Skill that pairs one coordinator with three isolated subagents to build real semantic HTML + CSS prototypes, render lossless `@2x` PNG review folders, and package developer-ready `_dev/` handoff bundles.

[![Workflow][workflow-badge]][repo-url]
[![Runtime][runtime-badge]][repo-url]
[![Output][output-badge]][renderer-url]
[![License][license-badge]](./LICENSE)

[Features](#features) · [Install](#install) · [Standalone Renderer](#standalone-renderer) · [Architecture](#architecture)

</div>

---

## Features

- **Three distinct directions in parallel** — One coordinator locks concrete hex palettes, typography pairings, spacing scales, and page archetypes before dispatching three isolated subagents concurrently.
- **Real HTML & CSS, never diffusion images** — Renders semantic markup through headless Chromium for crisp typography, legible real copy, consistent navigation, and exact `1440px` desktop + `390px` mobile breakpoints.
- **Zero-dependency `@2x` PNG renderer** — [`scripts/render_mockups.mjs`](./scripts/render_mockups.mjs) speaks raw CDP using Node.js 22's built-in `WebSocket` and `fetch` with ephemeral ports and isolated profiles, so all three subagents render safely in parallel with no `npm install`.
- **Automated render & layout audit** — Writes a per-variant `manifest.json` checking console errors, broken images, font loading, and horizontal overflow across every viewport.
- **Clean review folders, dev-ready handoff** — Top-level variant directories hold only lossless PNGs for Finder, Figma, or multimodal review; `_dev/` preserves `DESIGN.md`, `tokens.css`, and source HTML.
- **Agent-runtime portable** — Packaged as a standard Agent Skill with templates, subagent prompts, and sequential fallback when parallel delegation is unavailable.

## Install

Requires **Node.js >= 22** and a local Chromium-based browser (**Chrome**, **Chromium**, **Edge**, **Brave**, or **Playwright Chromium**; override via `CHROME_BIN`).

```sh
# Agent Skills CLI (skills.sh)
npx skills add gy5563/web-triptych

# Or clone directly into your AI agent's skills directory
git clone https://github.com/gy5563/web-triptych.git <your-skills-dir>/web-triptych
```

## Standalone Renderer

Run [`scripts/render_mockups.mjs`](./scripts/render_mockups.mjs) directly on any folder of static HTML pages:

```sh
node scripts/render_mockups.mjs \
  --pages ./variant-1/_dev/pages \
  --out ./variant-1 \
  --manifest ./variant-1/_dev/manifest.json \
  --viewports desktop,mobile
```

| Flag | Default | Description |
| --- | --- | --- |
| `--pages <dir>` | *required* | Directory containing numbered `*.html` files |
| `--out <dir>` | *required* | Output directory for rendered `@2x` PNGs |
| `--serve-root <dir>` | parent of variant/pages | Local HTTP root for resolving shared assets |
| `--manifest <file>` | `<out>/_dev/manifest.json` | Path for the JSON render & layout audit |
| `--viewports <list>` | `desktop,mobile` | Comma-separated presets (`desktop`, `mobile`, `tablet`) |
| `--scale <num>` | `2` | Device scale factor for Retina output |
| `--max-height <px>` | `16000` | Maximum logical full-page capture height |
| `--settle-ms <ms>` | `350` | Extra settle wait after load and `document.fonts` |
| `--chrome <path>` | auto-discovered | Explicit Chrome/Chromium binary (or env `CHROME_BIN`) |

## Architecture

<details>
<summary><strong>Output directory layout</strong></summary>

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

</details>

<details>
<summary><strong>Repository contents &amp; 4-phase workflow</strong></summary>

The skill runs in four phases: **1. Intake & Reference Analysis** → **2. Brief & 3 Design Directions** → **3. Parallel Subagent Build & Render** → **4. Coordinator Audit & Review Handoff**.

| Path | Role |
| --- | --- |
| [`SKILL.md`](./SKILL.md) | 4-phase coordinator workflow, output contract, verification gates, and pitfalls |
| [`templates/project-brief.md`](./templates/project-brief.md) | Shared product brief, sitemap, and filename matrix template |
| [`templates/design-directions.md`](./templates/design-directions.md) | 3-variant design system & surface archetype specification template |
| [`references/subagent-brief-template.md`](./references/subagent-brief-template.md) | Self-contained prompt template for parallel subagent execution |
| [`scripts/render_mockups.mjs`](./scripts/render_mockups.mjs) | Zero-dependency headless Chrome/Chromium CDP `@2x` PNG renderer & audit script |

</details>

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for details.

[repo-url]: https://github.com/gy5563/web-triptych
[renderer-url]: https://github.com/gy5563/web-triptych/blob/main/scripts/render_mockups.mjs
[workflow-badge]: https://img.shields.io/badge/Workflow-Coordinator_%2B_3_Subagents-18181b?style=flat-square
[runtime-badge]: https://img.shields.io/badge/Node.js-%3E%3D22-18181b?style=flat-square
[output-badge]: https://img.shields.io/badge/Output-Lossless_%402x_PNG-16a34a?style=flat-square
[license-badge]: https://img.shields.io/badge/License-MIT-18181b?style=flat-square
