# Design Directions Package

All three subagents read `PROJECT_BRIEF.md` for shared content and implement ONLY their assigned direction below.

---

## Variant 1: `variant-1-<slug>` — <Direction Name>

### Concept & Positioning
<2-4 sentences explaining the aesthetic philosophy, reference lineage, and how this direction differs fundamentally from Variants 2 and 3.>

### Color System (WCAG AA >= 4.5:1 body, >= 3:1 large text/UI)
| Role | Token | Hex | Usage |
|---|---|---|---|
| Page background | `--color-bg` | `#XXXXXX` | Main canvas |
| Elevated surface | `--color-surface` | `#XXXXXX` | Cards, panels, modals |
| Subtle surface | `--color-surface-muted` | `#XXXXXX` | Secondary bands, inputs |
| Primary text | `--color-text` | `#XXXXXX` | Headlines & body |
| Secondary text | `--color-text-muted` | `#XXXXXX` | Captions, metadata |
| Primary accent | `--color-accent` | `#XXXXXX` | Primary CTA, active states |
| Accent ink | `--color-accent-ink` | `#XXXXXX` | Text on primary accent |
| Hairline border | `--color-border` | `#XXXXXX` | Dividers, card strokes |

### Typography System
- **Display font:** `<Font Name>` (Google Fonts + fallback stack), weights `<e.g., 600, 700>`
- **Body font:** `<Font Name>` (Google Fonts + fallback stack), weights `<e.g., 400, 500, 600>`
- **Mono font (if used):** `<Font Name>`
- **Scale:** H1 `<size/line-height/tracking>`, H2 `<...>`, H3 `<...>`, Body `<16px/1.6>`, Eyebrow/Label `<12px/1.2/+0.08em>`

### Layout, Shape & Elevation
- **Grid & container:** `<e.g., 12-col, max-width 1240px, 24px gutter>`
- **Density & pacing:** `<e.g., generous editorial whitespace | tight data-dense>`
- **Border radius:** `<e.g., sharp 0-2px | soft 8-12px | pill 999px>`
- **Elevation:** `<e.g., flat 1px hairlines | layered soft ambient shadows | glassmorphic>`
- **Visuals & imagery:** `<e.g., geometric inline SVG diagrams, duotone frames, editorial photography placeholders>`

### Page Composition Directives
- `01-home`: <Specific layout hook — e.g., asymmetric split hero with live metric strip>
- `02-<page>`: <Specific layout hook>

### Do's & Don'ts
- **Do:** <Concrete visual rule>
- **Don't:** <Concrete anti-pattern to avoid>

---

## Variant 2: `variant-2-<slug>` — <Direction Name>
*(Repeat exact same structured sections with a genuinely distinct philosophy, palette, typography, and layout posture.)*

---

## Variant 3: `variant-3-<slug>` — <Direction Name>
*(Repeat exact same structured sections with a genuinely distinct philosophy, palette, typography, and layout posture.)*
