<h1 align="center">web-triptych</h1>

<p align="center">
  <b>Design three distinct website directions in parallel with AI agents.</b><br>
  One prompt dispatches a coordinator and three isolated subagents to build real HTML &amp; CSS prototypes, render lossless <code>@2x</code> PNG review folders, and package developer-ready <code>_dev/</code> handoff bundles.
</p>

<p align="center">
  <a href="#install"><img src="https://img.shields.io/badge/Agent_Skills-open_standard-18181b?style=flat-square" alt="Agent Skills open standard"></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/Runtime-Node_%E2%89%A5_22-18181b?style=flat-square" alt="Node.js 22 or later"></a>
  <a href="#showcase"><img src="https://img.shields.io/badge/Output-Lossless_%402x_PNG-16a34a?style=flat-square" alt="Lossless 2x PNG output"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-18181b?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#showcase">Showcase</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#how-it-works">How It Works</a> ·
  <a href="#install">Install</a> ·
  <a href="#prompts-to-try">Prompts</a> ·
  <a href="#architecture">Architecture</a>
</p>

<p align="center">
  <img src="./assets/demo.gif" width="820" alt="Web Triptych demo cycling through Editorial Paper, Technical Obsidian, Swiss Grid, and the side-by-side triptych review layout" />
</p>

<p align="center">
  <sub><b>Three distinct directions from a single prompt</b> — generated from <code>&quot;Design a landing page for Fieldnote, a local-first research notebook&quot;</code>.<br>Real semantic HTML &amp; CSS rendered at <code>2880×1800 @2x</code> desktop and <code>390px</code> mobile via headless Chromium with automated layout audits.</sub>
</p>

---

## Showcase

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase-editorial.webp" width="400" alt="Variant 1 Editorial Paper desktop render" /><br>
      <b>01 · Editorial Paper</b><br>
      <sub>Warm serif hierarchy, archival marginalia sheet, and print-inspired pacing.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase-obsidian.webp" width="400" alt="Variant 2 Technical Obsidian desktop render" /><br>
      <b>02 · Technical Obsidian</b><br>
      <sub>Dark workbench with SVG citation graph, FTS5 latency strip, and bento cards.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase-swiss.webp" width="400" alt="Variant 3 Swiss Grid desktop render" /><br>
      <b>03 · Swiss Grid</b><br>
      <sub>Exposed hairline grid, uppercase poster typography, and crimson accents.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase-responsive.webp" width="400" alt="390px mobile renders and automated manifest.json audit across all three variants" /><br>
      <b>390px Mobile &amp; Automated Audit</b><br>
      <sub>Every direction renders at desktop + mobile and passes zero-error, zero-overflow checks.</sub>
    </td>
  </tr>
</table>

---

## Quick Start

Requires **Node.js >= 22** and a local Chromium-based browser (**Chrome**, **Chromium**, **Edge**, **Brave**, or **Playwright Chromium**; override via `CHROME_BIN`).

```sh
# Install via Agent Skills CLI
npx skills add gy5563/web-triptych
```

Then ask your agent:

```text
"Use web-triptych to design three distinct landing page directions for Fieldnote, a local-first research notebook."
```

## How It Works

- **Three genuinely distinct directions in parallel** — One coordinator locks concrete hex palettes, typography pairings, spacing scales, and surface archetypes before dispatching three isolated subagents concurrently.
- **Real HTML & CSS, never diffusion images** — Renders semantic markup through headless Chromium for crisp typography, real copy, consistent navigation, and exact `1440px` desktop + `390px` mobile breakpoints.
- **Zero-dependency `@2x` PNG renderer** — [`scripts/render_mockups.mjs`](./scripts/render_mockups.mjs) speaks raw CDP using Node.js 22's built-in `WebSocket` and `fetch` with ephemeral ports and isolated profiles — no `npm install` needed.
- **Clean review folders, dev-ready handoff** — Top-level variant directories hold only lossless PNGs for Finder, Figma, or multimodal review; `_dev/` preserves `DESIGN.md`, `tokens.css`, `manifest.json`, and source HTML.

## Install

This repository follows the open [Agent Skills](https://agentskills.io) format and falls back cleanly to sequential execution when parallel subagents are unavailable.

| Agent | Install Command |
| --- | --- |
| **Skills CLI** | `npx skills add gy5563/web-triptych` |
| **Claude Code** | `git clone https://github.com/gy5563/web-triptych.git $HOME/.claude/skills/web-triptych` |
| **Codex** | `git clone https://github.com/gy5563/web-triptych.git $HOME/.agents/skills/web-triptych` |
| **Generic / Local** | `git clone https://github.com/gy5563/web-triptych.git <your-skills-dir>/web-triptych` |

## Prompts to Try

```text
Design three distinct homepage directions for a developer observability CLI (editorial, dark telemetry, Swiss grid).
Explore three visual directions for an independent specialty coffee roastery storefront with desktop and mobile mockups.
Redesign our docs landing page into three contrasting directions and export dev-ready tokens.css for each.
```

## Architecture

Run [`scripts/render_mockups.mjs`](./scripts/render_mockups.mjs) standalone on any folder of static HTML pages:

```sh
node scripts/render_mockups.mjs \
  --pages ./variant-1/_dev/pages \
  --out ./variant-1 \
  --manifest ./variant-1/_dev/manifest.json \
  --viewports desktop,mobile
```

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

<details>
<summary><strong>Standalone renderer CLI flags &amp; troubleshooting</strong></summary>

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

- **Browser not found:** Set `CHROME_BIN=/path/to/chrome` or pass `--chrome <path>`.
- **Node.js version error:** Upgrade to Node.js 22+ so global `WebSocket` and `fetch` are available without dependencies.

</details>

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for details.

Crafted with [readme-craft](https://github.com/gy5563/readme-craft) 👻
