---
version: 1.0
name: KIITKatalog-design-system
description: >
  KIIT Katalog V2's design language — a data-dense academic tool whose
  surface is a high-contrast monochrome canvas accented by a single
  signature colour: GeeksForGeeks green (#2f8d46). Every primary action,
  every active indicator, every conversion target is green. Everything else
  is zinc. The shape vocabulary is deliberately sharp and structured —
  rounded-md (6px) for interactive elements, rounded-lg (8px) for surfaces —
  no pills, no blur, no decorative gradients. Speed, legibility, and
  information density are the three north-stars.

colors:
  # Brand
  primary: "#2f8d46"
  primary-hover: "#236b34"
  primary-muted: "#eaf4ed"
  on-primary: "#ffffff"

  # Canvas (Light mode)
  canvas: "#ffffff"
  canvas-soft: "#f4f4f5"        # zinc-100
  canvas-softer: "#fafafa"      # zinc-50
  surface-pressed: "#e4e4e7"    # zinc-200 — pressed / divider

  # Text (Light mode)
  ink: "#09090b"                # zinc-950
  body: "#52525b"               # zinc-600
  mute: "#a1a1aa"               # zinc-400
  hairline: "#e4e4e7"           # zinc-200

  # Dark mode surfaces
  dark-canvas: "#09090b"        # zinc-950
  dark-canvas-soft: "#18181b"   # zinc-900
  dark-canvas-softer: "#27272a" # zinc-800
  dark-hairline: "#3f3f46"      # zinc-700

  # Dark mode text
  on-dark: "#fafafa"            # zinc-50
  on-dark-body: "#a1a1aa"       # zinc-400
  on-dark-mute: "#71717a"       # zinc-500

  # Semantic
  success: "#2f8d46"            # reuse primary
  error: "#ef4444"              # red-500
  warning: "#f59e0b"            # amber-500
  info: "#3b82f6"               # blue-500
  error-surface: "#fef2f2"
  warning-surface: "#fffbeb"
  info-surface: "#eff6ff"

typography:
  display-xxl:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: "-0.02em"
  display-xl:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: "-0.02em"
  display-lg:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: "-0.01em"
  display-md:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: "-0.01em"
  display-sm:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
  body-lg:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-md-strong:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  body-sm:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
  body-sm-strong:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  mono:
    fontFamily: "Geist Mono", "Fira Code", "Cascadia Code", monospace
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  button-lg:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
  button-md:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  button-sm:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label:
    fontFamily: Geist, system-ui, -apple-system, sans-serif
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: "0.06em"
    textTransform: uppercase

rounded:
  none: 0px
  sm: 4px        # tags, badges, inline chips
  md: 6px        # buttons, inputs — the platform's signature shape
  lg: 8px        # modals, dropdowns, drawers, larger cards
  xl: 12px       # section cards, panels, hero containers

spacing:
  xxs: 2px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  2xl: 20px
  3xl: 24px
  4xl: 32px
  5xl: 40px
  6xl: 48px

components:

  # ── Navigation ──────────────────────────────────────────────────
  nav-bar:
    backgroundColor: "{colors.canvas}"
    borderBottom: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md-strong}"
    height: 56px
    padding: "0 {spacing.4xl}"

  nav-link:
    textColor: "{colors.body}"
    activeTextColor: "{colors.ink}"
    activeIndicator: "{colors.primary}"
    typography: "{typography.body-md-strong}"
    transition: "colors 75ms"

  nav-link-active:
    textColor: "{colors.ink}"
    borderBottom: "2px solid {colors.primary}"

  sidebar-row:
    backgroundColor: "transparent"
    activeBackgroundColor: "{colors.primary-muted}"
    activeIndicator: "{colors.primary}"
    textColor: "{colors.body}"
    activeTextColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    typography: "{typography.body-md-strong}"

  # ── Buttons ──────────────────────────────────────────────────────
  button-primary:
    backgroundColor: "{colors.primary}"
    hoverBackgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  button-secondary:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    hoverBackgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  button-subtle:
    backgroundColor: "{colors.canvas-soft}"
    hoverBackgroundColor: "{colors.surface-pressed}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  button-danger:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.error}"
    hoverBackgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  button-ghost:
    backgroundColor: "transparent"
    hoverBackgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.body}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    transition: "colors 75ms"

  button-icon:
    backgroundColor: "{colors.canvas-soft}"
    hoverBackgroundColor: "{colors.surface-pressed}"
    textColor: "{colors.ink}"
    size: 32px
    rounded: "{rounded.md}"
    transition: "colors 75ms"

  # ── Inputs & Forms ────────────────────────────────────────────────
  text-input:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    focusBorder: "1px solid {colors.primary}"
    focusRing: "ring-2 ring-green-600/20"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.mute}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    height: 36px

  text-input-lg:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    focusBorder: "1px solid {colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg} {spacing.xl}"
    height: 44px

  search-input:
    backgroundColor: "{colors.canvas-soft}"
    border: "1px solid transparent"
    focusBorder: "1px solid {colors.primary}"
    focusBackgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.mute}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    height: 36px

  select-input:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    focusBorder: "1px solid {colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
    height: 36px

  form-label:
    textColor: "{colors.ink}"
    typography: "{typography.body-sm-strong}"
    marginBottom: "{spacing.xs}"

  form-helper:
    textColor: "{colors.mute}"
    typography: "{typography.body-sm}"

  form-error:
    textColor: "{colors.error}"
    typography: "{typography.body-sm}"

  # ── Cards & Surfaces ──────────────────────────────────────────────
  card-content:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  card-soft:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  card-green-tinted:
    backgroundColor: "{colors.primary-muted}"
    border: "1px solid #c3dfc9"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  card-dark:
    backgroundColor: "{colors.dark-canvas-soft}"
    border: "1px solid {colors.dark-hairline}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  card-elevated:
    backgroundColor: "{colors.canvas}"
    shadow: "0px 2px 8px rgba(0,0,0,0.08), 0px 0px 1px rgba(0,0,0,0.06)"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  # ── Tables ────────────────────────────────────────────────────────
  data-table:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    rounded: "{rounded.lg}"

  data-table-header:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.body}"
    typography: "{typography.label}"
    padding: "{spacing.md} {spacing.xl}"
    borderBottom: "1px solid {colors.hairline}"

  data-table-row:
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    padding: "{spacing.md} {spacing.xl}"
    height: 44px
    hoverBackgroundColor: "{colors.canvas-softer}"
    activeBackgroundColor: "{colors.primary-muted}"
    borderBottom: "1px solid {colors.hairline}"
    transition: "colors 75ms"

  data-table-row-selected:
    backgroundColor: "{colors.primary-muted}"
    borderLeft: "2px solid {colors.primary}"

  # ── Badges & Tags ─────────────────────────────────────────────────
  badge-default:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  badge-green:
    backgroundColor: "{colors.primary-muted}"
    textColor: "{colors.primary}"
    border: "1px solid #c3dfc9"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  badge-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  badge-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "#b45309"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  badge-info:
    backgroundColor: "{colors.info-surface}"
    textColor: "{colors.info}"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  # ── Tabs ──────────────────────────────────────────────────────────
  tab-bar:
    borderBottom: "1px solid {colors.hairline}"
    backgroundColor: "{colors.canvas}"

  tab-item:
    textColor: "{colors.mute}"
    activeTextColor: "{colors.ink}"
    activeBorderBottom: "2px solid {colors.primary}"
    typography: "{typography.body-md-strong}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  tab-item-chip:
    backgroundColor: "{colors.canvas-soft}"
    activeBackgroundColor: "{colors.primary}"
    textColor: "{colors.body}"
    activeTextColor: "{colors.on-primary}"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.lg}"
    transition: "colors 75ms"

  # ── Dialogs & Overlays ────────────────────────────────────────────
  modal:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    shadow: "0px 8px 32px rgba(0,0,0,0.12), 0px 0px 1px rgba(0,0,0,0.08)"
    rounded: "{rounded.lg}"
    padding: "{spacing.4xl}"
    maxWidth: 480px

  modal-header:
    typography: "{typography.display-sm}"
    textColor: "{colors.ink}"
    borderBottom: "1px solid {colors.hairline}"
    padding: "{spacing.3xl} {spacing.4xl}"

  dropdown:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    shadow: "0px 4px 16px rgba(0,0,0,0.10), 0px 0px 1px rgba(0,0,0,0.06)"
    rounded: "{rounded.md}"
    padding: "{spacing.xs} 0"

  dropdown-item:
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    hoverBackgroundColor: "{colors.canvas-soft}"
    padding: "{spacing.md} {spacing.xl}"
    transition: "colors 75ms"

  # ── Platform-Specific Components ──────────────────────────────────

  subject-card:
    description: "Compact card for a single subject in the semester browser grid."
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    hoverBorder: "1px solid #c3dfc9"
    hoverBackgroundColor: "{colors.primary-muted}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl} {spacing.3xl}"
    transition: "colors 75ms"

  semester-tab:
    description: "Top-level semester selector (S1–S8). Analogous to Uber's Ride/Drive tab toggle."
    backgroundColor: "{colors.canvas-soft}"
    activeBackgroundColor: "{colors.primary}"
    textColor: "{colors.body}"
    activeTextColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.xl}"
    transition: "colors 75ms"

  pyq-row:
    description: "Single row in the PYQ browser table. High information density."
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    padding: "{spacing.md} {spacing.xl}"
    height: 44px
    hoverBackgroundColor: "{colors.canvas-softer}"
    activeBackgroundColor: "{colors.primary-muted}"
    borderBottom: "1px solid {colors.hairline}"
    transition: "colors 75ms"

  exam-type-badge:
    description: "MID / END / SUPPLE badge on a PYQ row."
    mid:
      backgroundColor: "{colors.info-surface}"
      textColor: "{colors.info}"
    end:
      backgroundColor: "{colors.primary-muted}"
      textColor: "{colors.primary}"
    supple:
      backgroundColor: "{colors.warning-surface}"
      textColor: "#b45309"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  solution-panel:
    description: "Markdown solution panel — slides in alongside a selected PYQ row."
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    borderLeft: "3px solid {colors.primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"

  upvote-control:
    description: "Upvote button on notes and questions. Green when active."
    defaultColor: "{colors.mute}"
    activeColor: "{colors.primary}"
    activeBackgroundColor: "{colors.primary-muted}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs} {spacing.md}"
    transition: "colors 75ms"

  paper-badge:
    description: "Year badge (2024, 2023...) on PYQ rows."
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm-strong}"
    rounded: "{rounded.sm}"
    padding: "2px {spacing.sm}"

  search-hero:
    description: "The platform's central search card on the dashboard. Analogous to Uber's ride-request form card."
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    shadow: "0px 2px 8px rgba(0,0,0,0.06), 0px 0px 1px rgba(0,0,0,0.04)"
    rounded: "{rounded.xl}"
    padding: "{spacing.3xl}"

  contribution-card:
    description: "Pending/approved/rejected contribution in the admin moderation queue."
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"
    pending:
      borderLeft: "3px solid {colors.warning}"
    approved:
      borderLeft: "3px solid {colors.primary}"
    rejected:
      borderLeft: "3px solid {colors.error}"

  chat-message-user:
    description: "User bubble in the AI chat interface."
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md} {spacing.xl}"
    maxWidth: 80%

  chat-message-ai:
    description: "AI response bubble in the chat interface."
    backgroundColor: "{colors.canvas-soft}"
    border: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl} {spacing.3xl}"

  admin-stat-card:
    description: "Numeric KPI card on admin dashboard (total papers, pending contributions, etc.)."
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.3xl}"
    valueTypography: "{typography.display-lg}"
    labelTypography: "{typography.body-sm}"
    labelColor: "{colors.mute}"

  file-upload-zone:
    description: "Drag-and-drop upload target for PDF/PPT contributions."
    backgroundColor: "{colors.canvas-soft}"
    border: "2px dashed {colors.hairline}"
    hoverBorder: "2px dashed {colors.primary}"
    hoverBackgroundColor: "{colors.primary-muted}"
    textColor: "{colors.mute}"
    rounded: "{rounded.lg}"
    padding: "{spacing.6xl}"
    transition: "colors 100ms"

  # ── Feedback & Status ─────────────────────────────────────────────
  toast:
    backgroundColor: "{colors.dark-canvas-soft}"
    border: "1px solid {colors.dark-hairline}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.xl}"
    shadow: "0px 4px 12px rgba(0,0,0,0.2)"

  toast-success:
    borderLeft: "3px solid {colors.primary}"

  toast-error:
    borderLeft: "3px solid {colors.error}"

  empty-state:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.mute}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.6xl}"
    headingTypography: "{typography.display-sm}"
    headingColor: "{colors.body}"

  skeleton:
    backgroundColor: "{colors.canvas-soft}"
    shimmerColor: "{colors.surface-pressed}"
    rounded: "{rounded.md}"

  # ── Structural ────────────────────────────────────────────────────
  hero-band-light:
    description: "White hero section — default for landing page and dashboard top."
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.display-xxl}"
    padding: "{spacing.6xl} {spacing.4xl}"

  hero-band-dark:
    description: "Polarity-flipped dark section — used for featured content callouts mid-page."
    backgroundColor: "{colors.dark-canvas}"
    textColor: "{colors.on-dark}"
    typography: "{typography.display-xl}"
    padding: "{spacing.6xl} {spacing.4xl}"

  section-band-green:
    description: "Subtle green-tinted band for academic highlights or CTA sections."
    backgroundColor: "{colors.primary-muted}"
    borderTop: "1px solid #c3dfc9"
    borderBottom: "1px solid #c3dfc9"
    textColor: "{colors.ink}"
    padding: "{spacing.5xl} {spacing.4xl}"

  footer:
    backgroundColor: "{colors.dark-canvas}"
    border: "1px solid {colors.dark-hairline}"
    textColor: "{colors.on-dark-body}"
    typography: "{typography.body-sm}"
    padding: "{spacing.5xl} {spacing.4xl}"

---


## Overview

KIIT Katalog V2 is an academic resource platform for KIIT students — PYQs, notes, AI-generated solutions, topic analytics, practice mode. The design language reflects that mission: every pixel is in service of fast, dense, legible information, not decoration.

The color story is a direct parallel to Uber's black-and-white duet: where Uber uses `#000000` as its single conversion anchor, Katalog uses **GFG green (`#2f8d46`)** as its single chromatic signature. Everything else is zinc — on both light and dark surfaces. No blue accents, no purple, no gradients. Green appears on exactly one thing per viewport: the primary action.

The shape vocabulary replaces Uber's pill (`rounded-full`) with a **structured sharp-medium** approach. `rounded-md` (6px) is the signature for all interactive elements — buttons, inputs, tabs, chips. `rounded-lg` (8px) for cards and panels. No pill shapes on large elements, no bubble shapes, no heavy rounding. The geometry signals precision, not friendliness.

**Key Characteristics:**
- A green-and-monochrome hierarchy: GFG green (`{colors.primary}`) for every primary CTA, every active state indicator, every conversion target. Zinc for everything else.
- `rounded-md` 6px is the platform's shape signature — consistent on buttons, inputs, tabs, and chips.
- Data density is a first-class concern. `text-sm` (14px) is the baseline for tables and content. Use `p-3`/`p-4`, not `p-6`/`p-8`.
- Alternating surface rhythm borrowed from Uber: white section → dark zinc section → green-tinted section. Depth comes from contrast polarity, not shadows.
- Academic diagram-style icons and subject illustrations (no stock photography, no decorative blobs).
- Transitions are always `duration-75` or `duration-100` — imperceptibly fast. Never `duration-300` or longer.

---

## Colors

### Brand & Accent

- **GFG Green** (`{colors.primary}` — `#2f8d46`): The platform's only chromatic anchor. Every primary button, every active tab underline, every active sidebar indicator, every upvote active state. The system has no secondary accent.
- **GFG Hover** (`{colors.primary-hover}` — `#236b34`): Exclusively the hover/pressed state for primary green surfaces.
- **GFG Muted** (`{colors.primary-muted}` — `#eaf4ed`): The lightest green tint. Used for selected table rows, active badge backgrounds, hover states on subject cards, and green-tinted section bands.

### Surface (Light Mode)

- **Canvas** (`{colors.canvas}` — `#ffffff`): The default page background and default card surface.
- **Canvas Soft** (`{colors.canvas-soft}` — `#f4f4f5`): Subtle off-white for search inputs, table headers, empty states, skeleton loaders, and subtle button variants.
- **Canvas Softer** (`{colors.canvas-softer}` — `#fafafa`): The lightest surface — nested inputs on white cards, table row hover.
- **Surface Pressed** (`{colors.surface-pressed}` — `#e4e4e7`): Active/pressed fills for secondary interactive elements. Also used as a divider color.

### Text (Light Mode)

- **Ink** (`{colors.ink}` — `#09090b`): All primary headings, table data, and primary body copy on light surfaces.
- **Body** (`{colors.body}` — `#52525b`): Secondary copy — card sub-labels, nav links (inactive), supporting descriptions.
- **Mute** (`{colors.mute}` — `#a1a1aa`): Placeholder text, metadata, timestamps, fine print. The minimum readable contrast for non-interactive text.
- **Hairline** (`{colors.hairline}` — `#e4e4e7`): The system's universal border color for cards, inputs, table rows, and dividers. All borders are 1px.

### Dark Mode Surfaces

- **Dark Canvas** (`{colors.dark-canvas}` — `#09090b`): Stark dark background — the polarity-flip equivalent to Uber's black bands.
- **Dark Canvas Soft** (`{colors.dark-canvas-soft}` — `#18181b`): Dark card surfaces, sidebar, and nav in dark mode.
- **Dark Canvas Softer** (`{colors.dark-canvas-softer}` — `#27272a`): Nested surfaces in dark mode.
- **Dark Hairline** (`{colors.dark-hairline}` — `#3f3f46`): Borders on dark surfaces.

### Dark Mode Text

- **On Dark** (`{colors.on-dark}` — `#fafafa`): Primary text on dark surfaces.
- **On Dark Body** (`{colors.on-dark-body}` — `#a1a1aa`): Secondary text on dark surfaces.
- **On Dark Mute** (`{colors.on-dark-mute}` — `#71717a`): Muted text on dark surfaces.

### Semantic

Semantic colors are reserved for system feedback states only — they never decorate UI.

| Role | Color | Surface | Use |
|---|---|---|---|
| Success | `#2f8d46` (primary) | `{colors.primary-muted}` | Approved contributions, upload success |
| Error | `#ef4444` | `#fef2f2` | Validation errors, rejection state |
| Warning | `#f59e0b` | `#fffbeb` | Pending review, expiry warnings |
| Info | `#3b82f6` | `#eff6ff` | Informational notices |

---

## Typography

### Font Family

One face carries the entire platform: **Geist**, Google's open-source sans-serif already configured in the project via `next/font/google`. Geist Mono for all code and monospaced content.

The Geist family maps cleanly onto the Uber two-face model:
- **Weight 700** at display sizes — headlines, section titles, card headings. Equivalent to `UberMove` at weight 700.
- **Weight 500/600** at body and button sizes — labels, strong body, buttons. Equivalent to `UberMoveText` at weight 500.
- **Weight 400** at default body — paragraph copy, table rows, captions.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-xxl}` | 48px | 700 | 56px | -0.02em | Landing page hero headline |
| `{typography.display-xl}` | 36px | 700 | 44px | -0.02em | Dashboard section headings |
| `{typography.display-lg}` | 28px | 700 | 36px | -0.01em | Card and panel major headings |
| `{typography.display-md}` | 22px | 600 | 30px | -0.01em | Sub-section headings |
| `{typography.display-sm}` | 18px | 600 | 26px | — | Component headings, modal titles |
| `{typography.body-lg}` | 16px | 400 | 24px | — | Lead paragraphs, hero subtext |
| `{typography.body-md}` | 14px | 400 | 20px | — | **Default content baseline.** Table rows, card body, form help text |
| `{typography.body-md-strong}` | 14px | 500 | 20px | — | Bold inline body, nav links, sidebar items |
| `{typography.body-sm}` | 12px | 400 | 18px | — | Captions, timestamps, secondary metadata |
| `{typography.body-sm-strong}` | 12px | 500 | 16px | — | Badge labels, chip labels, table header sub-labels |
| `{typography.mono}` | 13px | 400 | 20px | — | Code snippets, question IDs, markdown source |
| `{typography.label}` | 11px | 600 | 14px | +0.06em | Table column headers (uppercase eyebrows) |
| `{typography.button-lg}` | 15px | 500 | 22px | — | Primary CTA buttons on hero |
| `{typography.button-md}` | 13px | 500 | 18px | — | Default button label |
| `{typography.button-sm}` | 12px | 500 | 16px | — | Small/compact buttons inside table rows |

### Principles

- **Sentence-case everywhere.** No all-caps headlines. `{typography.label}` (column headers, eyebrow tags) is the sole uppercase context.
- **`tracking-tight` on display.** `{typography.display-xxl}` through `{typography.display-md}` use `letterSpacing: -0.01em` to `-0.02em`. Never add positive letter-spacing to headings.
- **14px is the data baseline.** Resist the urge to increase body text to 16px in tables and dense content areas. Every `px` of size increase is a row you lose.
- **No italic in the UI.** Italic is reserved strictly for Markdown-rendered content in solution panels.
- **Weight 700 for display; weight 500 for buttons; weight 400 for body.** Never put a button label at weight 700.

---

## Layout

### Spacing System

Base unit: **4px**. All spacing tokens are multiples of 4, with `xs: 4px` as the smallest practical unit.

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `{spacing.xxs}` | 2px | `gap-0.5` | Icon-to-label micro gaps |
| `{spacing.xs}` | 4px | `p-1` | Compact badge padding, icon gaps |
| `{spacing.sm}` | 6px | `gap-1.5` | Button-to-icon gap, inline gaps |
| `{spacing.md}` | 8px | `p-2` | Button vertical padding, table cell v-padding |
| `{spacing.lg}` | 12px | `p-3` | Button horizontal padding, form row gap |
| `{spacing.xl}` | 16px | `p-4` | Standard content padding, card inner gap |
| `{spacing.2xl}` | 20px | `p-5` | Medium padding |
| `{spacing.3xl}` | 24px | `p-6` | Card padding (standard) |
| `{spacing.4xl}` | 32px | `p-8` | Section horizontal gutters |
| `{spacing.5xl}` | 40px | `p-10` | Section vertical padding |
| `{spacing.6xl}` | 48px | `p-12` | Hero vertical padding, empty states |

### Grid & Container

- **Max width**: 1280px (Tailwind `max-w-7xl`), centred.
- **Gutters**: `{spacing.4xl}` 32px desktop, `{spacing.xl}` 16px mobile.
- **Dashboard grid**: 12-column at desktop. Semester browser: 3–4 columns subject cards. PYQ view: full-width table + optional 35% side panel.
- **Admin grid**: 240px fixed sidebar + fluid content area.

### Column Patterns

| Context | Desktop | Tablet | Mobile |
|---|---|---|---|
| Subject card grid | 3–4 columns | 2 columns | 1 column |
| Stats row (admin) | 4 columns | 2 columns | 2 columns |
| PYQ browser | Table (65%) + Panel (35%) | Full table | Full table (panel stacks below) |
| Landing hero | Content (55%) + Search card (40%) | Stacked | Stacked |
| Admin layout | Sidebar (240px) + Content | Collapsible sidebar | Drawer sidebar |

### Whitespace Philosophy

Uber uses `32px` card-to-card rhythm and tight inner stacking. We match that philosophy:
- **Between section bands**: `{spacing.5xl}` 40px vertical gap.
- **Inside cards**: `{spacing.3xl}` 24px padding; inner element stacks use `{spacing.xl}` 16px gap.
- **Table rows**: `{spacing.md}` 8px vertical, `{spacing.xl}` 16px horizontal cell padding. Dense, not cramped.
- **No padding inflation**: `p-6` is the maximum for a standard card. `p-8` only for hero bands and empty states.

### Responsive Strategy

#### Breakpoints

| Name | Width | Key Changes |
|---|---|---|
| Mobile | < 640px | Sidebar hidden (drawer); subject cards 1-up; nav hamburger |
| Tablet | 640–1023px | Subject cards 2-up; PYQ panel stacks below table; sidebar collapsible |
| Desktop | 1024–1279px | Full layout: sidebar + content; PYQ table + side panel |
| Desktop-Large | ≥ 1280px | Container caps at 1280px; bands full-width, content centered |

#### Touch Targets

Button heights: `button-primary` renders at 36px (8px vertical padding + 20px line-height), `button-icon` at 32px. On mobile, interactive elements inflate to a minimum of 44px tall via `min-h-11` to meet WCAG touch guidelines. Table rows are 44px minimum height at all sizes.

#### Collapsing Strategy

- **Navbar**: full link row at desktop. Hamburger + slide-out drawer at mobile.
- **Sidebar (admin)**: fixed 240px at desktop. Icon-only collapsed at tablet. Full-overlay drawer at mobile.
- **PYQ table + solution panel**: side-by-side at desktop (65/35 split). Panel stacks below table at tablet and mobile.
- **Subject card grid**: 4 columns → 3 → 2 → 1 as viewport shrinks.
- **Semester tab row**: horizontal scroll on mobile — never wraps.

---

## Elevation & Depth

Shadows are used sparingly. The primary depth signal is **contrast polarity** (white band → dark zinc band → green-tinted band), not shadows. Shadows appear only where a surface needs to float above a context.

| Level | CSS | Use |
|---|---|---|
| Level 0 — Flat | No shadow, no border — use `{colors.hairline}` border only | Default card, table, input |
| Level 1 — Card | `0px 2px 8px rgba(0,0,0,0.08), 0px 0px 1px rgba(0,0,0,0.06)` | Elevated cards, hover-lifted subject cards |
| Level 2 — Float | `0px 4px 16px rgba(0,0,0,0.10), 0px 0px 1px rgba(0,0,0,0.06)` | Search hero card, modal dialogs |
| Level 3 — Overlay | `0px 8px 32px rgba(0,0,0,0.12), 0px 0px 1px rgba(0,0,0,0.08)` | Dropdowns, command palette, toast notifications |

### Polarity-Flip Depth

The platform uses three surface modes in alternating bands — borrowed directly from Uber's page rhythm:

1. **White band** (`{colors.canvas}`) — default; most content lives here.
2. **Dark zinc band** (`{colors.dark-canvas}`) — polarity flip for featured or hero-callout sections; white text, green CTA.
3. **Green-tinted band** (`{colors.primary-muted}`) — soft green wash for academic highlights, CTA sections, or sign-in prompts.

The shift between these bands IS the depth signal. No shadows needed between bands.

### Decorative Depth

- **Left-border accent**: solution panels and contribution cards use a `border-l-[3px] border-l-green-600` strip as a visual anchor — the platform's equivalent of Uber's pill button hierarchy.
- **Active row indicator**: selected PYQ table rows use `{colors.primary-muted}` background + `border-l-2 border-l-green-600` — the same accent bar pattern seen in Uber's `ex-app-shell-row`.
- **Sidebar active indicator**: active sidebar nav items use `{colors.primary-muted}` background and `{colors.primary}` left-edge 3px border — not a colored icon, just a green strip.

---

## Shapes

### Border Radius Scale

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `{rounded.none}` | 0px | `rounded-none` | Full-bleed bands, separator lines, footer fill |
| `{rounded.sm}` | 4px | `rounded` | Badges, tags, inline chips, paper-year labels |
| `{rounded.md}` | 6px | `rounded-md` | **The platform's signature shape.** All buttons, all inputs, tabs, select dropdowns |
| `{rounded.lg}` | 8px | `rounded-lg` | Cards, modals, drawers, panels, dropdowns |
| `{rounded.xl}` | 12px | `rounded-xl` | Hero search card, large feature panels |

### The Shape Rule

Where Uber uses the pill (`rounded-full`, 999px) as its universal interactive shape, KIIT Katalog uses `rounded-md` (6px). Every button, every input, every tab chip, every filter chip carries `rounded-md`. This creates a structured, technical aesthetic — the visual language of a tool, not a consumer app.

**Exceptions documented:**
- Avatars are always circular (`rounded-full`).
- Progress bars are `rounded-full` on both track and fill.
- Badges and tags use `rounded` (4px) — one step tighter than buttons.
- Skeleton loaders match the radius of the element they represent.

---

## Motion

Every interactive state transition must feel instantaneous. Long transitions communicate hesitation; this platform communicates speed.

| Context | Duration | Tailwind |
|---|---|---|
| Color state changes (hover, active, focus) | 75ms | `transition-colors duration-75` |
| Background fills | 75ms | `transition-colors duration-75` |
| Border color changes | 75ms | `transition-colors duration-75` |
| Shadow changes | 100ms | `transition-shadow duration-100` |
| Opacity (loading, skeleton) | 150ms | `transition-opacity duration-150` |
| Drawer / panel slide | 150ms | CSS transform, `ease-out` |
| Modal enter | 100ms | CSS opacity + scale, `ease-out` |
| Toast enter | 150ms | CSS translate + opacity, `ease-out` |

**NEVER use:**
- `duration-300`, `duration-500`, `duration-700` — these feel sluggish in a data tool.
- `animate-bounce`, `animate-pulse` (except skeleton loaders).
- `ease-in-out` on enter animations — always `ease-out` so the element arrives crisply.
- Transitions on layout properties (height, width, padding) — too expensive and visually distracting.

---

## Components

### Buttons

**`button-primary`** — the canonical green CTA.
- Background `{colors.primary}`, hover `{colors.primary-hover}`, text `{colors.on-primary}`, label in `{typography.button-md}`, padding `{spacing.md} {spacing.xl}`, shape `{rounded.md}`. One primary button per visible action group.

**`button-secondary`** — the bordered outline button for secondary actions.
- Background `{colors.canvas}`, border `1px solid {colors.hairline}`, hover `{colors.canvas-soft}`, text `{colors.ink}`, same label and padding, shape `{rounded.md}`.

**`button-subtle`** — for tertiary actions inside cards.
- Background `{colors.canvas-soft}`, hover `{colors.surface-pressed}`, text `{colors.ink}`, shape `{rounded.md}`.

**`button-danger`** — for destructive actions (delete, reject).
- Background `{colors.canvas}`, border `1px solid {colors.error}`, hover `{colors.error-surface}`, text `{colors.error}`, shape `{rounded.md}`. Never use a solid red fill for destructive — the outline conveys caution without alarm.

**`button-ghost`** — for icon-adjacent text actions in toolbars.
- Background `transparent`, hover `{colors.canvas-soft}`, text `{colors.body}`, shape `{rounded.md}`.

**`button-icon`** — for toolbar icon buttons (filter, sort, download).
- Background `{colors.canvas-soft}`, hover `{colors.surface-pressed}`, size 32×32px, shape `{rounded.md}`.

### Inputs

**`text-input`** — the default field.
- Background `{colors.canvas}`, border `1px solid {colors.hairline}`, focus border `1px solid {colors.primary}` + `ring-2 ring-green-600/20`, shape `{rounded.md}`, height 36px.

**`text-input-lg`** — for prominent search fields.
- Same as `text-input` but height 44px and `{typography.body-lg}`.

**`search-input`** — for in-context search bars (subject filter, question search).
- Background `{colors.canvas-soft}`, transparent border until focused, shape `{rounded.md}`. Softens visually inside the page flow.

**`select-input`** — for semester, year, exam-type filter dropdowns.
- Same chrome as `text-input`. Custom-styled chevron using current `{colors.body}` color.

### Cards

**`card-content`** — default card surface with hairline border.
- Background `{colors.canvas}`, border `1px solid {colors.hairline}`, shape `{rounded.lg}`, padding `{spacing.3xl}`.

**`card-soft`** — gray-tinted card for secondary regions.
- Background `{colors.canvas-soft}`, shape `{rounded.lg}`, padding `{spacing.3xl}`.

**`card-green-tinted`** — used for highlighted subject cards, active selection states, feature callouts.
- Background `{colors.primary-muted}`, border `1px solid #c3dfc9`, shape `{rounded.lg}`.

**`card-dark`** — for the polarity-flipped dark sections.
- Background `{colors.dark-canvas-soft}`, border `1px solid {colors.dark-hairline}`, text `{colors.on-dark}`, shape `{rounded.lg}`.

**`card-elevated`** — for cards that need to float (search hero, modals).
- Background `{colors.canvas}`, Level 1 shadow, shape `{rounded.lg}`.

### Tables

**`data-table`** — the primary data presentation surface (PYQ browser, admin queue).
- Container: border `1px solid {colors.hairline}`, shape `{rounded.lg}`, no inner gutters.
- **Header**: `{colors.canvas-soft}` background, `{typography.label}` (uppercase 11px), `{colors.body}` text, `{spacing.md} {spacing.xl}` padding, `borderBottom`.
- **Row**: `{colors.canvas}` background, 44px height, `{typography.body-md}`, hover `{colors.canvas-softer}`, active `{colors.primary-muted}`, `borderBottom`.
- **Selected row**: `{colors.primary-muted}` background, `border-l-2 border-l-primary` — the green left-strip indicator.

### Navigation

**`nav-bar`** — the 56px sticky top bar.
- Background `{colors.canvas}`, `border-b border-hairline`, `{spacing.4xl}` horizontal padding. In dark mode: `{colors.dark-canvas-soft}` with `{colors.dark-hairline}` border.

**`nav-link`** — the top nav link items.
- Text `{colors.body}` default, `{colors.ink}` on hover/active. Active state: `border-b-2 border-primary` underline. Never bold inactive links.

**`sidebar-row`** — the admin sidebar nav item.
- 40px height, `{rounded.md}`, hover `{colors.canvas-soft}`, active: `{colors.primary-muted}` background + `border-l-3 border-primary` left strip + text `{colors.primary}`.

**`footer`** — the dark footer band.
- Background `{colors.dark-canvas}`, text `{colors.on-dark-body}`, padding `{spacing.5xl} {spacing.4xl}`. Column heads in `{typography.body-md-strong}` at `{colors.on-dark}`.

### Platform-Specific

**`semester-tab`** — the S1–S8 semester selector.
- A horizontally scrollable chip row. Default: `{colors.canvas-soft}` background, `{colors.body}` text. Active: `{colors.primary}` background, `{colors.on-primary}` text. Shape `{rounded.md}`. Analogous to Uber's Ride/Drive tab toggle.

**`subject-card`** — compact subject grid card.
- `{card-content}` base. Hover: `border-color` shifts to `#c3dfc9`, background shifts to `{colors.primary-muted}`. Contains: subject display name (`{typography.body-md-strong}`), paper count badge, year range in `{colors.mute}`.

**`pyq-row`** — a single row in the PYQ browser.
- 44px tall. Left: question title (`{typography.body-md}`) + topic tags (`badge-default`). Right: exam type badge, year badge, upvote control, expand icon. On click: opens `solution-panel`.

**`solution-panel`** — the slide-in markdown viewer.
- `border-l-3 border-primary` left strip. Markdown rendered in `{typography.mono}` for code, `{typography.body-md}` for prose. Background `{colors.canvas}`.

**`search-hero`** — the central search card on the student dashboard.
- Analogous to Uber's `request-form-card`. Level 2 shadow, `{rounded.xl}`, `{spacing.3xl}` padding. Contains: `search-input` full-width + `semester-tab` row below + `button-primary` "Browse PYQs".

**`contribution-card`** — admin moderation queue item.
- Base `{card-content}`. Left strip: `border-l-3 border-warning` (pending), `border-l-3 border-primary` (approved), `border-l-3 border-error` (rejected). Contains: file name, uploader, subject badge, timestamp, approve/reject buttons.

**`file-upload-zone`** — drag-and-drop PDF/PPT upload target.
- `{colors.canvas-soft}` with `2px dashed {colors.hairline}`. Hover and drag-over: `2px dashed {colors.primary}` + `{colors.primary-muted}` background. Center-aligned icon + label in `{colors.mute}`.

**`chat-message-user`** — student message in AI chat.
- `{colors.primary}` background, `{colors.on-primary}` text, `{rounded.lg}`, right-aligned.

**`chat-message-ai`** — AI response bubble.
- `{colors.canvas-soft}` background, `border border-hairline`, `{rounded.lg}`. Markdown prose inside uses `{typography.body-md}`. Left-aligned.

**`upvote-control`** — the note/question upvote button.
- Default: chevron-up icon in `{colors.mute}` + count in `{colors.body}`. Active (voted): icon + count in `{colors.primary}`, background `{colors.primary-muted}`. `{rounded.md}`, inline-flex.

**`admin-stat-card`** — dashboard KPI tile.
- `{card-content}` base. Value: `{typography.display-lg}` in `{colors.ink}`. Label: `{typography.body-sm}` in `{colors.mute}`. Optional delta badge (green for positive, red for negative).

---

## Do's and Don'ts

### Do
- Reserve `{colors.primary}` (`#2f8d46`) for exactly one primary action per viewport. One green button per action group is the whole conversion story.
- Use `{rounded.md}` 6px on every interactive element — buttons, inputs, chips, tabs. Consistency is the shape language.
- Use the left `border-l-3 border-primary` strip to indicate active or selected states (sidebar rows, table rows, solution panels). This is the platform's structural accent equivalent.
- Set data-dense content (PYQ tables, admin queues) at `{typography.body-md}` 14px. Never inflate table rows to 16px body for "readability" — density is the feature.
- Use `transition-colors duration-75` on all hover/focus states. Every interaction should feel immediate.
- Use polarity-flip bands (white → dark zinc → green-tinted) to break section rhythm. The contrast shift is the depth cue — no shadow needed between bands.
- Implement `focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2` on every interactive element for keyboard accessibility.
- On dark surfaces, use `{colors.primary}` green CTAs only — never gray or white primary buttons in dark sections.

### Don't
- Don't introduce a second accent color. No blue primary buttons, no amber highlights as decoration. Every accent is `{colors.primary}` green or a semantic color (`{colors.error}`, `{colors.warning}`) — and semantic colors are never decorative.
- Don't use `rounded-full` on buttons, cards, inputs, or any large element. Pills are explicitly forbidden by this platform's design philosophy.
- Don't use `backdrop-blur`, `bg-opacity-*` translucency, or glassmorphism. Every surface is opaque.
- Don't use gradients — no `bg-gradient-*`, no mesh backgrounds, no glowing borders. Flat colors only.
- Don't use `duration-300` or longer on any UI transition. Slow transitions on an academic data tool feel broken, not polished.
- Don't add drop shadows to flat content cards. Level 0 (no shadow, hairline border) is the default. Shadow is reserved for floating surfaces only.
- Don't use `p-8` or larger padding inside standard cards. `{spacing.3xl}` 24px is the maximum for card interior padding.
- Don't all-caps any headline. `{typography.label}` (table headers, eyebrow tags) is the sole all-caps context — and it is 11px/600 weight, never a full heading.
- Don't render destructive actions (delete, reject) with a solid red fill button. Always use `button-danger` — white background, red border and text — to signal caution without panic.
- Don't use stock photography or generic hero images. Subject-specific academic icons, clean data visualizations, or no illustration at all.
