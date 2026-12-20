# Subagent Assignment Template (Coordinator -> Each Worker)

Use this structure when building the 3 entries in `delegate_task(tasks=[...])`. Replace all `<PLACEHOLDERS>` with concrete absolute paths and variant details.

## Goal (per subagent)

```text
Design and render the complete multi-page mockup set for <VARIANT_SLUG> (<DIRECTION_NAME>) into <VARIANT_DIR>, delivering lossless @2x PNG screenshots at the folder root and clean developer handoff files in <VARIANT_DIR>/_dev/.
```

## Context (per subagent)

```text
You are one of 3 independent web-design subagents working in parallel. You own ONLY <VARIANT_SLUG>.

## Inputs (read these first with read_file)
- Shared brief & complete copy: <OUTPUT_ROOT>/brief/PROJECT_BRIEF.md
- Design directions (implement ONLY section '<VARIANT_SLUG>'): <OUTPUT_ROOT>/brief/DESIGN_DIRECTIONS.md
- Supplied assets dir (if any): <OUTPUT_ROOT>/brief/assets/ (reference from _dev/pages/*.html via ../../../brief/assets/<file>)

## Output Contract
- Review folder (PNGs ONLY at top level): <VARIANT_DIR>/
- Dev handoff folder: <VARIANT_DIR>/_dev/
  - <VARIANT_DIR>/_dev/tokens.css — shared CSS custom properties + base reset + typography + shared header/footer styles
  - <VARIANT_DIR>/_dev/DESIGN.md — formal Google DESIGN.md spec matching your exact tokens and rationale
  - <VARIANT_DIR>/_dev/pages/00-style-tile.html — visual design system sheet (palette swatches with hex codes, typography specimen, buttons, inputs, cards, badges, spacing)
  - <VARIANT_DIR>/_dev/pages/01-*.html ... NN-*.html — EVERY page listed in PROJECT_BRIEF.md
  - <VARIANT_DIR>/_dev/manifest.json — generated automatically by the renderer

## Craft & Technical Rules
1. Follow your assigned direction's philosophy, hex palette, typography, grid, and page surface archetypes strictly.
2. Load Google Fonts via <link> with graceful system fallbacks so pages look crisp online or offline.
3. Maintain strict cross-page consistency: identical header/nav, footer, spacing rhythm, radii, and tokens across every page.
4. Use real copy and realistic data from PROJECT_BRIEF.md — zero Lorem Ipsum.
5. Never hide sections behind scroll-triggered opacity:0 animations or lazy reveal scripts (full-page captures shoot at scroll y=0).
6. Never hotlink fragile external stock images. Use supplied assets from brief/assets/, clean inline SVGs, CSS patterns, or intentional art-directed visual frames.
7. Ensure responsive layouts work cleanly at both 1440px desktop and 390px mobile with zero horizontal overflow (scrollWidth <= clientWidth).

## Render Command (run via terminal)
node <RENDER_SCRIPT_PATH> \
  --pages <VARIANT_DIR>/_dev/pages \
  --out <VARIANT_DIR> \
  --serve-root <OUTPUT_ROOT> \
  --viewports <VIEWPORTS> \
  --scale 2

## Self-Audit Before Returning
1. Inspect <VARIANT_DIR>/_dev/manifest.json: verify consoleErrors === 0, brokenImages === 0, horizontalOverflow === false, and every expected PNG exists.
2. Call vision_analyze on 00-style-tile-desktop.png, 01-*-desktop.png, and at least one interior page + one mobile PNG. Fix any clipping, contrast, spacing, or alignment issue in HTML/CSS and re-run the render script.
3. Return a concise report containing:
   - Absolute path to <VARIANT_DIR>
   - List of every rendered PNG with pixel dimensions
   - Manifest audit summary (totalPngs, consoleErrors, brokenImages, horizontalOverflow)
   - Any notable design choices or caveats
```
