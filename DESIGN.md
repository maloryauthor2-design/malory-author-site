# DESIGN.md — maloryauthor.com

Own-name literary & nonfiction author site. **Strict separation:** this document governs `maloryauthor.com` alone. Never borrow colors, fonts, or scales from other projects, and never link other author identities here.

## 1. Visual Direction
Dark editorial literary press — deep obsidian navy canvas (`#0d1015`), muted slate surfaces (`#1a1e24`), warm parchment body ink (`#E8E0CC`), restrained antique gold accents (`#C9A85A`), and serif/sans editorial pairing (`Literata` + `Source Sans 3`).

## 2. Live Tokens (`style.css` `:root`)
Do **not** rewrite the live `3,772`-line stylesheet to chase a new scale. Reference the existing tokens below when adding or editing rules:

| Role | Token | Value | Notes |
| --- | --- | --- | --- |
| Page canvas | `--color-bg` / `--c-bg` | `#0d1015` | Main background |
| Elevated surface | `--color-surface` / `--c-surface-2` | `#1a1e24` / `#1a1e26` | Cards & panels |
| Borders (decorative) | `--color-border` / `--color-border-light` | `#333` / `#444` | Decorative dividers only (below 3:1) |
| Primary body text | `--color-text` | `#E8E0CC` | Warm parchment |
| Muted text | `--color-text-muted` / `--color-text-dim` | `#9AA0A8` | Secondary labels & metadata |
| Soft secondary text | `--c-text-soft` | `#b6b8bd` | Legacy editorial blocks |
| Legacy mute text | `--c-text-mute` | `#7d8088` | **Caution:** `4.23:1` on `#1a1e26` — large/decorative text only |
| Primary accent | `--color-gold` / `--c-gold` | `#C9A85A` | Links, focus rings, key actions |
| Accent hover | `--color-gold-light` / `--c-gold-warm` | `#E0C478` | Hover highlight |
| Display font | `--font-display` | `'Literata', 'Newsreader', Georgia, serif` | Headings |
| Body font | `--font-body` | `'Source Sans 3', system-ui, -apple-system, sans-serif` | Prose & UI |
| Type floor token | `--fs-xs` | `0.78rem` (`12.48px` at `16px` root) | House floor is `0.75rem` (`12px`) |
| Radii | `--radius-sm` / `--radius-md` / `--radius-lg` | `4px` / `8px` / `12px` | Subtle editorial corners |
| Container width | `--max-width` | `900px` | Reading-friendly measure |

## 3. Verified WCAG Contrast Ratios
Calculated directly against the live hex tokens (`>= 4.5:1` required for normal text, `>= 3:1` for large text and essential control boundaries):

| Pair | Ratio | Status |
| --- | --- | --- |
| `#E8E0CC` (`--color-text`) on `#0d1015` | `14.49:1` | AAA |
| `#b6b8bd` (`--c-text-soft`) on `#0d1015` | `9.60:1` | AAA |
| `#C9A85A` (`--color-gold`) on `#0d1015` | `8.38:1` | AAA |
| `#121212` on `#C9A85A` (skip link / buttons) | `8.24:1` | AAA |
| `#C9A85A` (`--color-gold`) on `#1a1e24` | `7.36:1` | AAA |
| `#9AA0A8` (`--color-text-muted`) on `#0d1015` | `7.23:1` | AAA |
| `#9AA0A8` (`--color-text-muted`) on `#1a1e24` | `6.35:1` | AA (large AAA) |
| `#7d8088` (`--c-text-mute`) on `#0d1015` | `4.82:1` | AA |
| `#7d8088` (`--c-text-mute`) on `#1a1e26` | `4.23:1` | **Below AA for small text** — prefer `--color-text-muted` or `--c-text-soft` on elevated cards |
| `#333333` on `#0d1015` / `#444444` on `#1a1e24` | `1.51:1` / `1.72:1` | Decorative separators only — do not rely on these alone for required control boundaries |

## 4. Accessibility & Editing Rules
- **No blind full-CSS rewrite:** Patch real defects surgically; keep existing working layout/spacing intact and stay compatible with append-style update blocks.
- **Text floor:** Minimum `0.75rem` (`12px` at `16px` root) across visible text, labels, metadata, and nav links (house standard; WCAG sets no universal `12px` minimum).
- **Zoom-safe fluid type:** Always anchor `clamp()` preferred values with `rem + vw` (never pure `vw`) and verify **200% browser zoom** actually enlarges text meaningfully without clipping.
- **Tap targets:** Standalone controls (`min-width: 44px; min-height: 44px` on mobile `.social-links a`, buttons, and interactive pills).
- **Motion & focus:** Keep visible `:focus-visible` outlines unobstructed by sticky headers; `@media (prefers-reduced-motion: reduce)` must zero `animation-duration`, `animation-delay`, `transition-duration`, and `transition-delay`.
- **Media:** All cover images carry explicit `width`/`height` attributes (and `aspect-ratio` on lazy-loaded wrappers where needed).

## 5. Mandatory 5-Width Visual QA
Before shipping any edit, render and inspect real browser screenshots at:
1. **`320 × 568`** (WCAG 1.4.10 reflow)
2. **`360 × 800`** (small Android)
3. **`390 × 844`** (iPhone)
4. **`820 × 1180`** (tablet breakpoint transition)
5. **`1440 × 900`** (desktop)

Run the advisory checker first:
```bash
python3 ~/.agents/skills/author-site-design/scripts/audit_design_tokens.py --fail-a11y index.html
```
Passing the script is advisory only — inspect actual screenshots, keyboard Tab/Escape focus flow, and nested overflow before signing off.
