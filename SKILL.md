---
name: web-triptych
description: Use when designing web pages via 3 parallel subagents.
version: 1.0.0
author: Laalaasaur (gy5563), Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [web-design, mockups, multi-agent, delegation, png, design-system, workflow, web-triptych]
    related_skills: [design-md, claude-design, popular-web-designs, design-taste-frontend]
---

# Web Triptych — Multi-Agent Web Design Workflow

Orchestrate a coordinator-plus-3-subagents web design sprint. You (the coordinator) synthesize the user's references and content into a structured brief and design directions, delegate all page mockups in parallel to 3 independent subagents, and deliver 3 clean review folders of developer-ready visual mockups.

## When to Use

- User wants to explore 3 parallel visual directions or layout variants for a multi-page website before engineering implementation.
- User supplies references (URLs, screenshots, inspiration, brand guidelines) plus site content and wants 3 separate folders of page mockups to review.

**Don't use for:**
- A single one-off interactive HTML prototype or slide deck -> use `claude-design`.
- Writing only a standalone token spec file without page mockups -> use `design-md`.
- Implementing production framework code inside an existing app repo directly -> use the repo's coding workflow.

## Output Format & Directory Layout

### Chosen Format: Lossless `@2x` PNG + Companion `_dev/` Handoff Bundle

Each subagent authors real semantic **HTML + CSS** first, then renders every page via headless Chromium into **lossless `@2x` PNG** screenshots placed at the root of its review folder.

Why this format is optimal for both visual review and downstream development:
- **Lossless `@2x` PNG (review root):** Exact hex colors, crisp 1px hairlines, sharp anti-aliased typography, zero JPEG/lossy-WebP artifacts, native macOS Quick Look / Finder / Figma support, and clean multimodal LLM readability.
- **Real HTML + CSS rendering (not AI diffusion images):** Guarantees legible copy, consistent navigation/grid across every page, real web fonts, and accurate responsive breakpoints.
- **Companion `_dev/` bundle:** Stores `DESIGN.md`, `tokens.css`, `pages/*.html`, and `manifest.json` out of the way of visual browsing. Once the user picks a winning folder, downstream coding agents inherit both pixel-accurate PNG ground truth and exact CSS tokens/markup.

### Standard Workspace Structure

```text
<output_root>/
├── brief/
│   ├── PROJECT_BRIEF.md          # Shared product context, sitemap, full copy, assets, constraints
│   ├── DESIGN_DIRECTIONS.md      # 3 packaged design directions (style, palette, type, layout)
│   └── assets/                   # Copied user logos, photography, or brand assets (if any)
├── variant-1-<slug>/             # Subagent 1 review folder
│   ├── 00-style-tile-desktop.png # Palette swatches, typography scale, core UI components
│   ├── 01-home-desktop.png       # 1440px full-page @2x PNG
│   ├── 01-home-mobile.png        # 390px full-page @2x PNG (omit if --viewports desktop)
│   ├── 02-<page>-desktop.png
│   ├── ...
│   └── _dev/                     # Developer handoff artifacts (kept out of image root)
│       ├── DESIGN.md             # Formal token spec (Google DESIGN.md format)
│       ├── tokens.css            # CSS custom properties shared by all pages
│       ├── manifest.json         # Render audit (dimensions, fonts, errors, overflow)
│       └── pages/                # Source HTML files rendered into the root PNGs
├── variant-2-<slug>/             # Subagent 2 review folder (identical filename set)
└── variant-3-<slug>/             # Subagent 3 review folder (identical filename set)
```

## Prerequisites

- **Node.js >= 22** (uses built-in `WebSocket` and `fetch`; zero npm installs required).
- **Local Chrome, Chromium, Edge, Brave, or Playwright Chromium** (auto-discovered by `scripts/render_mockups.mjs`, or override with `CHROME_BIN`).
- Load `templates/project-brief.md`, `templates/design-directions.md`, and `references/subagent-brief-template.md` via `skill_view` before authoring the Phase 2 docs and Phase 3 prompts.

## Procedure

### Phase 1 — Intake & Reference Analysis (Coordinator)

1. Inspect every input the user supplied before proposing directions:
   - Local screenshots or moodboards -> `vision_analyze`.
   - Reference websites -> `web_extract` (or `browser_exec` + `capture_screenshot()` when layout/visual styling matters).
   - Existing docs, copy decks, or codebases -> `read_file` / `search_files`.
   - Named brand references (e.g., Stripe, Linear, Vercel) -> check `popular-web-designs` via `skill_view`.
2. Determine the **exploration mode**:
   - **Mode A — Divergent Directions (default):** User gave references or mood inspiration without locking exact hex codes and fonts. Create 3 genuinely distinct visual directions (different aesthetic philosophy, palette, typography pairing, and layout posture).
   - **Mode B — Convergent Executions:** User locked one specific style, palette, and typography. Keep the locked tokens across all 3 variants, but define 3 meaningfully distinct layout/composition architectures so the 3 folders never look like near-clones.
3. Clarify ONLY genuine blockers via `clarify` (e.g., missing page inventory or core product description). Default sensible values without over-asking: viewports = `desktop` (1440px) + `mobile` (390px); output root = `<cwd>/web-design-review/<project-slug>/`.

**Completion criterion:** Complete numbered sitemap (`01-...` through `NN-...`), reference takeaways, exploration mode, target viewports, and absolute `<output_root>` are settled.

### Phase 2 — Package Brief & Design Directions (Coordinator)

1. Load `templates/project-brief.md` and `templates/design-directions.md` with `skill_view`.
2. Copy or symlink any user-supplied brand logos or photos into `<output_root>/brief/assets/` so all 3 subagents can reference them reliably via relative paths (`../../../brief/assets/<file>`).
3. Write `<output_root>/brief/PROJECT_BRIEF.md` using `write_file`:
   - Product overview, target audience, tone of voice, and locked constraints.
   - Reference distillation (what visual traits to adopt vs avoid; never clone proprietary brand marks or copy).
   - Shared navigation items, footer structure, and complete page-by-page sitemap with real copy, real labels, and realistic sample data (ban Lorem Ipsum).
   - Exact expected filename table so all 3 folders are 1-to-1 comparable.
4. Write `<output_root>/brief/DESIGN_DIRECTIONS.md` using `write_file` containing all 3 variant specs (`variant-1-<slug>`, `variant-2-<slug>`, `variant-3-<slug>`). For each variant, specify:
   - **Design philosophy & positioning** (1-paragraph thesis + what differentiates it from the other two).
   - **Color system** (exact hex codes for background, elevated surface, primary/secondary text, primary accent, hover/border, semantic states — targeting WCAG AA >= 4.5:1 for body text and >= 3:1 for large text/UI).
   - **Typography system** (display, body, and mono fonts using reliable Google Fonts + system fallback stack, plus exact size scale, weights, line-heights, letter-spacing).
   - **Layout, spacing, radii & elevation** (container max-width, grid rhythm, border radius scale, shadow/border posture, imagery/SVG art direction).
   - **Surface archetype per page** (commit each page to one primary archetype — Monitor, Operate, Compare, Configure, Decide/Learn, Explore, or Command/Inspect — to prevent generic centered-hero + 3-card slop on non-marketing pages).
   - **Do's and Don'ts** specific to that direction.

**Completion criterion:** Both `brief/PROJECT_BRIEF.md` and `brief/DESIGN_DIRECTIONS.md` exist on disk, contain zero placeholders, and define 3 clearly differentiated variants.

### Phase 3 — Parallel Design & Rendering (`delegate_task`)

1. Load `references/subagent-brief-template.md` with `skill_view`.
2. Spawn all 3 subagents in **one** `delegate_task` batch call (`tasks` array of length 3) so they execute concurrently. Pass every child self-contained `context` with:
   - Absolute paths to `brief/PROJECT_BRIEF.md`, `brief/DESIGN_DIRECTIONS.md`, and `brief/assets/` (if present).
   - Its assigned variant slug and absolute output folder (`<output_root>/variant-N-<slug>/`).
   - The exact absolute path to this skill's renderer script (`<skill_dir>/scripts/render_mockups.mjs`) and the exact `terminal` command to run it.
   - The required viewport list (`desktop,mobile` or `desktop`) and exact expected PNG filenames.
   - Instructions to author `_dev/tokens.css`, `_dev/DESIGN.md`, and `_dev/pages/00-style-tile.html` + every sitemap page, render all PNGs, visually inspect rendered PNGs via `vision_analyze`, fix defects, and return verifiable file paths + manifest metrics.
3. **Async rule:** If `delegate_task` dispatches in the background, output a single status line naming the 3 dispatched variants and end your turn to wait for completions. Do not poll.
4. **Fallback when delegation is unavailable:** If `delegate_task` cannot be called in the current context, execute all 3 variants sequentially yourself following the identical folder/render/audit rules, and note in the final summary that they ran sequentially.

**Completion criterion:** All 3 subagents have returned their deliverable paths and manifest summaries.

### Phase 4 — Coordinator Verification & Review Handoff

Subagent summaries are self-reports, not proof. Verify independently before presenting to the user:

1. **Disk completeness:** Confirm all 3 folders exist and each contains the exact same set of non-empty PNG files (`00-style-tile-desktop.png` + every sitemap page for every requested viewport) plus `_dev/DESIGN.md`, `_dev/tokens.css`, and `_dev/manifest.json`.
2. **Manifest audit:** Read each `_dev/manifest.json` with `read_file`. Every variant must have `consoleErrors: 0`, `brokenImages: 0`, and `horizontalOverflow: false` across all rendered pages.
3. **Visual spot-check:** Call `vision_analyze` on at least `00-style-tile-desktop.png` and `01-*-desktop.png` (plus any complex interior page) across all 3 folders to confirm:
   - Distinct visual identity across the 3 folders.
   - Legible contrast, proper font rendering, intact layout, zero blank/hidden scroll-reveal sections.
   - Shared nav/footer and cohesive system fidelity.
4. **Repair if needed:** If any variant has missing files, console errors, overflow, or visual defects, resume ONLY that subagent with `delegate_task(action='continue', subagent_id=..., message=...)` citing the exact file and defect, then re-verify.
5. **Deliver Review Guide:** Present to the user:
   - Absolute paths to the 3 review folders and `brief/`.
   - Compact comparison table of the 3 directions (philosophy, key hex colors, typography, layout highlight).
   - Verification status (page count, viewports, error/overflow audit).
   - Ask which folder (or mix of elements) they want to lock in for refinement or production development.

**Completion criterion:** All 3 folders verified on disk, zero manifest failures, visual spot-check passed, and review summary delivered.

## Post-Review Handoff to Development

Once the user selects a winning folder (or requests a merged hybrid):
- The root PNGs serve as pixel-accurate visual acceptance targets.
- `_dev/DESIGN.md` can be validated with `npx -y @google/design.md lint` and exported to Tailwind v4 CSS or W3C DTCG JSON (see `design-md`).
- `_dev/tokens.css` and `_dev/pages/*.html` give frontend coding agents exact spacing, typography, responsive structure, and component states to port into React, Next.js, Vue, or static production code.

## Pitfalls

- **Never use AI image generation for UI mockups.** Diffusion models garble UI copy, invent inconsistent navbars across pages, and provide zero extractable CSS/tokens for downstream dev. Always author HTML+CSS and render lossless `@2x` PNGs.
- **Never hide content behind scroll-reveal `opacity: 0` animations.** Full-page headless captures photograph the page at scroll `y=0`; scroll-triggered JS observers leave lower sections invisible.
- **Never hotlink fragile external stock URLs.** Unreachable CDN images trigger `brokenImages > 0` and blank boxes. Use supplied `brief/assets/`, purposeful inline SVG artwork/diagrams, CSS gradients/textures, or clean geometric placeholders.
- **Parallel render collisions:** Always use `scripts/render_mockups.mjs` (it allocates ephemeral `--remote-debugging-port=0`, random HTTP port, and isolated temp Chrome profiles so all 3 subagents render safely at the same time).
- **Near-identical clones:** If the coordinator writes vague directions ("modern, clean, minimalist"), all 3 subagents converge on generic purple/blue SaaS templates. Specify concrete hex palettes, named typefaces, density, radii, and surface archetypes per variant.
- **Cluttered review folders:** Keep only final `.png` images at the top level of each `variant-N-<slug>/` folder; put HTML, CSS, DESIGN.md, and manifest inside `_dev/`.

## Verification

- [ ] `brief/PROJECT_BRIEF.md` and `brief/DESIGN_DIRECTIONS.md` written and complete
- [ ] Exactly 3 `variant-N-<slug>/` folders exist with identical, complete PNG sets
- [ ] Every `_dev/manifest.json` reports `consoleErrors === 0`, `brokenImages === 0`, `horizontalOverflow === false`
- [ ] Visual spot-check via `vision_analyze` confirms legible, distinct, defect-free mockups across all 3 folders
- [ ] User receives exact folder paths and a concise comparison table
