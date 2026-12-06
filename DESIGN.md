---
name: CET-6 精读词本
description: Highlighter-annotated mobile reading vocabulary notebook with ink-navy structure, hairline rules, and mastery-coded translucent washes.
colors:
  bg-header: "#1B2432"
  bg-header-elev: "#263347"
  hl-unfamiliar-bg: "#FECDD3"
  hl-unfamiliar-border: "#F490A0"
  hl-unfamiliar-ink: "#881337"
  hl-unfamiliar-bar: "#FB7185"
  hl-fuzzy-bg: "#FEF08A"
  hl-fuzzy-border: "#E5C835"
  hl-fuzzy-ink: "#6B3C0A"
  hl-fuzzy-bar: "#FACC15"
  hl-mastered-bg: "#BBF7D0"
  hl-mastered-border: "#6EE09B"
  hl-mastered-ink: "#14532D"
  hl-mastered-bar: "#4ADE80"
  focus-ring: "#1D4ED8"
  bg-desk: "#EAECE6"
  bg-paper: "#FCFCFA"
  bg-surface: "#FFFFFF"
  bg-shelf: "#F3F4F0"
  bg-sentence: "#F7F8F4"
  ink-primary: "#141C27"
  ink-secondary: "#334050"
  ink-muted: "#4A5768"
  ink-on-dark: "#F8FAFC"
  ink-on-dark-muted: "#C5D1E2"
  rule-hairline: "#E2E6EC"
  rule-strong: "#CBD2DB"
  rule-dark: "#334257"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  body-reading:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Segoe UI\", system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
  mono:
    fontFamily: "ui-monospace, \"SFMono-Regular\", Menlo, Consolas, \"Liberation Mono\", monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.bg-header}"
    textColor: "{colors.ink-on-dark}"
    rounded: "{rounded.xs}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.bg-header-elev}"
    textColor: "{colors.ink-on-dark}"
  button-ghost:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.xs}"
    padding: "6px 11px"
    height: "36px"
  button-mask-toggle:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.bg-header}"
    rounded: "{rounded.xs}"
    padding: "6px 11px"
    height: "36px"
  button-mask-toggle-active:
    backgroundColor: "{colors.hl-fuzzy-bg}"
    textColor: "{colors.ink-primary}"
  chip-filter:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.xs}"
    padding: "5px 7px"
    height: "32px"
  chip-filter-active:
    backgroundColor: "{colors.bg-header}"
    textColor: "{colors.ink-on-dark}"
  badge-unfamiliar:
    backgroundColor: "{colors.hl-unfamiliar-bg}"
    textColor: "{colors.hl-unfamiliar-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  badge-fuzzy:
    backgroundColor: "{colors.hl-fuzzy-bg}"
    textColor: "{colors.hl-fuzzy-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  badge-mastered:
    backgroundColor: "{colors.hl-mastered-bg}"
    textColor: "{colors.hl-mastered-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  input-search:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xs}"
    padding: "0 8px 0 10px"
    height: "38px"
  card-word-row:
    backgroundColor: "{colors.bg-paper}"
    textColor: "{colors.ink-primary}"
    padding: "14px 16px"
  card-word-row-expanded:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-primary}"
    padding: "14px 16px"
  card-sentence-box:
    backgroundColor: "{colors.bg-sentence}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xs}"
    padding: "10px 12px"
  nav-bottom:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-muted}"
    height: "58px"
---

# Design System: CET-6 精读词本

## Overview

**Creative North Star: "The Highlighter-Annotated Reading Sheet"**

This visual system treats a mobile CET-6 vocabulary list like a crisp printed exam reading sheet annotated with real study markers rather than a stack of rounded consumer cards. A deep ink-navy header rail anchors the top of the viewport with an instant proportional mastery density bar, while the study surface below unfolds on daylight-white reading paper divided only by 1px structural hairlines.

Color is reserved almost entirely for meaning and state. Three calibrated highlighter washes—rose for unfamiliar, lemon for fuzzy, and mint for mastered—live directly on the target word inside its original reading sentence, on status badges, and on inline grading controls, always paired with distinct geometric shape marks so status reads accurately in peripheral vision and without relying on hue alone. Interactions stay flat, immediate, and one-handed: tapping a word isolates it inline by gently dimming sibling rows instead of launching disruptive modals.

The visual language deliberately rejects soft floating card stacks, diffuse drop shadows, decorative gradients, and heavy webfont downloads so the notebook opens instantaneously on cellular networks and feels calm during rapid daily review.

**Key Characteristics:**
- Daylight-white paper ground (`#FCFCFA`) paired with a dark ink-navy structural rail (`#1B2432`) and cool-tinted utility shelves (`#F3F4F0`).
- Zero drop shadows; all spatial hierarchy comes from 1px hairlines (`#E2E6EC`, `#CBD2DB`), subtle surface shifts, and inline focal dimming.
- Three calibrated highlighter triads (rose, lemon, mint) that bind reading-sentence highlights, mastery badges, grade buttons, and the top density bar into one color-and-shape grammar.
- Sharp 2px editorial corners across controls and highlights, with 4px reserved only for the flashcard completion card.
- Zero-latency system sans-serif bilingual typography paired with tabular monospace for IPA phonetics, parts of speech, dates, and live counts.

## Colors

A high-contrast paper-and-ink neutral palette punctuated strictly by a deep ink-navy structural anchor and three translucent study-highlighter triads.

### Primary
- **Ink Navy** (`#1B2432`): Sticky header rail, primary action buttons, flashcard reveal button, active filter and toolbar chips, active speaking button, expanded word-row top and bottom frame borders, flashcard progress fill, toast background, active bottom-navigation indicator, and text input caret.
- **Elevated Ink Navy** (`#263347`): Hover state for ink-navy primary actions and the flashcard reveal button.

### Secondary
- **Unfamiliar Rose Wash** (`#FECDD3`): Highlighter background on unfamiliar words inside reading sentences, unfamiliar status badges, selected/hovered unfamiliar grade buttons, and armed destructive reset buttons.
- **Unfamiliar Rose Border** (`#F490A0`): 1px border on unfamiliar badges, active/hovered unfamiliar grade buttons, armed reset buttons, and the inline reset confirmation strip.
- **Unfamiliar Rose Ink** (`#881337`): High-contrast text and icon ink on rose washes and destructive button labels.
- **Unfamiliar Rose Bar** (`#FB7185`): Saturated rose segment and legend icon inside the dark header's mastery density bar.
- **Fuzzy Lemon Wash** (`#FEF08A`): Highlighter background on fuzzy words in reading sentences, fuzzy status badges, active global mask toggle button, selected/hovered fuzzy grade buttons, and native text `::selection` highlight. Also used at low opacity (`rgba(254, 240, 138, 0.14)` fill, `0.34` border) for the active batch pill in the dark header.
- **Fuzzy Lemon Border** (`#E5C835`): 1px border on fuzzy badges, active/hovered fuzzy grade buttons, and the active global mask toggle.
- **Fuzzy Lemon Ink** (`#6B3C0A`): Deep ochre-brown text and icon ink on lemon washes.
- **Fuzzy Lemon Bar** (`#FACC15`): Saturated yellow segment and legend icon inside the dark header's mastery density bar.
- **Mastered Mint Wash** (`#BBF7D0`): Highlighter background on mastered words inside reading sentences, mastered status badges, and selected/hovered mastered grade buttons.
- **Mastered Mint Border** (`#6EE09B`): 1px border on mastered badges and active/hovered mastered grade buttons.
- **Mastered Mint Ink** (`#14532D`): Deep forest ink on mint washes and mastered shape icons.
- **Mastered Mint Bar** (`#4ADE80`): Saturated green segment and legend icon inside the dark header's mastery density bar.

### Tertiary
- **Focus Cobalt** (`#1D4ED8`): Universal 2px `:focus-visible` keyboard focus outline (2px offset) on light surfaces; switches to Fuzzy Lemon Wash (`#FEF08A`) on the dark header mask toggle for contrast.

### Neutral
- **Desk Linen** (`#EAECE6`): Root page backdrop visible flanking the centered 720px reading sheet on viewports `>= 768px`.
- **Reading Paper** (`#FCFCFA`): Main sheet canvas, resting word rows, flashcard toolbar, and footer surface.
- **Pure White Surface** (`#FFFFFF`): Active/expanded word row, flashcard stage surface, search input, batch selector, unselected chips and grade buttons, speak buttons, ghost buttons, mask toggle at rest, and fixed bottom navigation bar.
- **Utility Shelf** (`#F3F4F0`): Search-and-filter control shelf, dimmed sibling word rows during focal expansion, masked meaning strips, skeleton placeholders, flashcard progress track, reset confirmation strip, and scrollbar track.
- **Sentence Tint** (`#F7F8F4`): Original reading sentence callout box, starter-deck notice banner, and active bottom navigation tab fill.
- **Primary Reading Ink** (`#141C27`): English headwords, English reading sentences, revealed flashcard meanings, headings, active search input text, and selected mask toggle ink.
- **Secondary Reading Ink** (`#334050`): Chinese definitions in the list, unselected filter chips, toolbar chips, ghost buttons, speak icons, and completion summaries.
- **Muted Metadata Ink** (`#4A5768`): IPA phonetics, part-of-speech tags, collocation lines, Chinese sentence translations, batch/source labels, timestamps, placeholders, and inactive navigation tabs.
- **On-Dark White** (`#F8FAFC`): Primary titles, bold stat counts, and primary button labels over Ink Navy surfaces.
- **On-Dark Muted** (`#C5D1E2`): Secondary stat labels in the dark header bar.
- **Subtle Hairline** (`#E2E6EC`): 1px internal dividers between resting word rows, sentence box borders, expanded detail dividers, flashcard separators, and resting speak button borders.
- **Strong Rule** (`#CBD2DB`): 1px structural boundaries on interactive controls (inputs, selects, chips, grade/ghost/danger buttons), utility shelf bottom border, bottom navigation top border, desktop sheet side rails, and scrollbar thumb.
- **Dark Rule** (`#334257`): 1px border framing dark floating surfaces such as the status toast.

### Named Rules
**The Semantic-Only Color Rule.** Chromatic hues exist solely to encode the three mastery states (rose, lemon, mint) and keyboard focus (cobalt). Never introduce decorative accent colors on chrome, icons, or headers.

**The Dual-Cue Mastery Rule.** Every mastery status indicator pairs its calibrated highlighter wash with its dedicated geometric SVG shape—filled dot (`●`) for unfamiliar, half-filled circle (`◐`) for fuzzy, checkmark (`✓`) for mastered—and deep matching ink so state never relies on color alone.

**The Live Wash Sync Rule.** Changing a word's mastery level immediately updates its inline sentence highlight, status badge, grade button fill, and top density bar segment in lockstep using the same triad tokens.

## Typography

**Display & Body Font:** Native system sans-serif stack (`-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Segoe UI", system-ui, sans-serif`)
**Label/Mono Font:** System tabular monospace stack (`ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace`)

**Character:** Zero-latency, bilingual-first clarity. Using native CJK and Latin system sans-serif faces ensures instantaneous rendering on mobile cellular networks and crisp stroke balance between English headwords and Chinese definitions, while tabular monospace isolates phonetic transcriptions, parts of speech, dates, and live counts from prose.

### Hierarchy
- **Display** (`800`, `2rem` / `32px`, `1.15`, `-0.025em` tracking): Centered flashcard headword; sized for instant one-glance recognition during self-testing.
- **Headline** (`700`, `1.25rem` / `20px`, `1.25`, `-0.015em` tracking): List-mode English headwords; establishes strong scannable anchors down the ruled sheet.
- **Title** (`700`, `1.0625rem` / `17px`, `1.2`, `0.01em` tracking): Sticky header brand title. Related sub-titles use `1.125rem` (`18px`, `700`) for flashcard round completion and `1.0625rem` (`17px`, `600`, `1.55` line-height) for revealed flashcard Chinese meanings.
- **Body** (`400`, `0.9375rem` / `15px`, `1.5`): Chinese meanings in list rows, capped at `68ch` for comfortable reading.
- **Body Reading** (`400`, `0.875rem` / `14px`, `1.65`): Original CET-6 English reading sentences (capped at `68ch`) and search field text; generous line-height leaves breathing room for inline highlighted words. Secondary prose (Chinese sentence translations, collocations, control labels) steps down to `0.8125rem` (`13px`, `1.45`–`1.5`).
- **Label** (`600`, `0.75rem` / `12px`, `1.2`): Mastery badges, filter chips, toolbar chips, bottom navigation labels, header stat labels, and source tags. Compact batch pill and chip count numerals sit at `0.6875rem` (`11px`).
- **Mono** (`600`, `0.75rem` / `12px`, `1.4`, `tabular-nums`): IPA phonetics (`0.75rem` in list, `0.875rem` on flashcard), part-of-speech tags, header/chip/flashcard counters (`0.8125rem` on flashcard counter), and entry dates.

### Named Rules
**The Tabular Metadata Rule.** Every numeric counter, date stamp, IPA transcription, and part-of-speech tag uses the monospace stack with `font-variant-numeric: tabular-nums` so counts never jitter horizontally when mastery changes.

**The 68-Character Measure Rule.** Reading prose—Chinese meanings, English reading sentences, sentence translations, and notice banners—never exceeds `68ch` even on wide desktop viewports.

## Layout

The application uses a single-column mobile-first reading sheet designed around `390×844` one-handed sessions, then framed cleanly on wider screens without rearranging the mental model.

- **Vertical Stack:** A sticky Ink Navy topbar (`z-index: 30`, safe-area-top aware, `14px 16px 12px` padding) sits above the muted Utility Shelf (`10px 16px` padding, hidden in flashcard mode), followed by the scrollable workspace (with `64px + env(safe-area-inset-bottom)` bottom clearance) and a fixed `58px` 2-column Bottom Navigation bar (`z-index: 40`).
- **Spacing Rhythm:** Built on a tight `4px` base cadence—`4px` icon-to-label gaps, `8px` control-row and vertical stack gaps, `12px` metadata and sentence padding, `16px` mobile horizontal rail padding (`14px 16px` per word row), expanding to `24px` horizontal rail padding on desktop.
- **Touch Targets:** Interactive controls maintain thumb-friendly heights—`32px` minimum for compact chips and sort buttons, `36px`–`38px` for header toggles, inputs, selects, ghost buttons, and inline speak triggers, `40px` for list-mode grade buttons and primary actions, `46px` for flashcard reveal and grade buttons, and `58px` for bottom navigation tabs.
- **Responsive Breakpoint (`>= 768px`):** The page background shifts to Desk Linen (`#EAECE6`) with `24px` horizontal body gutters. Both the main app shell and fixed bottom navigation lock to `max-width: 720px`, centered with `1px` Strong Rule (`#CBD2DB`) left and right rails. Horizontal padding across header, utility shelf, word rows, banners, footer, and flashcards widens from `16px` to `24px`, batch selectors widen (`max-width: 210px`, batch pill `240px`), and desktop keyboard shortcut hints appear in the footer.

## Elevation & Depth

This system is strictly flat—zero `box-shadow` declarations exist anywhere in the stylesheet. Depth, separation, and focus are conveyed entirely through surface tone shifts, `1px` structural hairlines, and inline opacity dimming.

- **Tonal Layering:** Five closely stepped neutral planes organize hierarchy from farthest to nearest: Desk Linen (`#EAECE6`) -> Utility Shelf (`#F3F4F0`) -> Sentence Tint (`#F7F8F4`) -> Reading Paper (`#FCFCFA`) -> Pure White Surface (`#FFFFFF`), anchored at the top by high-contrast Ink Navy (`#1B2432`).
- **Focal Isolation Without Modals:** Expanding a word row lifts it onto Pure White Surface (`#FFFFFF`) framed by `1px` Ink Navy top and bottom borders (`margin-top: -1px`, `z-index: 1`), while sibling rows simultaneously dim to `opacity: 0.78` on Utility Shelf (`#F3F4F0`) over `180ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Motion Grammar:** Every transition uses a single decelerating easing curve (`cubic-bezier(0.16, 1, 0.3, 1)`): `150ms` for compact control states, `180ms` for focal row isolation and global masking, `220ms` for the signature left-to-right highlighter sweep (`clip-path: inset(0 100% 0 0)` to `inset(0 0 0 0)`) and flashcard progress bar, and `240ms` for the top density bar segments. Under `prefers-reduced-motion: reduce`, all durations collapse to `0.01ms`.

### Named Rules
**The Zero-Shadow Sheet Rule.** Surfaces never cast drop shadows. Use `1px` hairlines (`#E2E6EC` / `#CBD2DB`), Ink Navy active frames (`#1B2432`), and tonal plane shifts to establish separation.

**The Inline Focal Isolation Rule.** Word inspection happens in place within the ruled list by brightening the active row to `#FFFFFF` with Ink Navy rules and dimming siblings (`opacity: 0.78` on `#F3F4F0`), rather than opening overlay drawers or modal dialogs.

## Shapes

Form language is crisp, rectangular, and notebook-like—rejecting pill buttons and soft cards in favor of clipped editorial geometry.

- **Corner Radius:** Virtually every interactive and content container uses a `2px` radius (`--radius-xs`): buttons, search box, batch select, filter chips, status badges, mask strips, sentence boxes, inline highlights, and toast notifications. A slightly softer `4px` radius (`--radius-sm`) appears only on the standalone flashcard round-completion panel.
- **Border Strokes:** Solid `1px` rules define structure (`#E2E6EC` for passive dividers, `#CBD2DB` for interactive control edges, `#1B2432` for expanded row emphasis). Dashed `1px` borders (`1px dashed #CBD2DB`) signal reveal-on-tap recall prompts—specifically masked Chinese meaning strips and the flashcard sentence-hint toggle.
- **Iconography:** All icons are crisp inline SVGs—never font glyphs or emoji—sized at `18px` for primary actions/navigation, `13px` for compact buttons/badges, and `11px` for header density legends, using `1.5`–`1.75px` strokes.

### Named Rules
**The Dashed-Prompt Rule.** A `1px dashed` border (`#CBD2DB`) is reserved exclusively for active-recall concealment prompts (hidden meaning strips and optional sentence hints) that reveal study content on tap.

## Components

Controls feel tactile, compact, and decisive—built for rapid thumb taps with clear borders and immediate color-shift feedback.

### Buttons
- **Shape:** Sharp editorial corners (`2px` radius).
- **Primary:** Solid Ink Navy (`#1B2432`) fill and `1px` border with On-Dark White (`#F8FAFC`) semibold text, `40px` min-height (`8px 16px` padding) for standard actions and `46px` full-width (`0.9375rem`) for the flashcard reveal trigger.
- **Hover / Focus:** Transitions to Elevated Ink Navy (`#263347`); keyboard focus applies a `2px` Focus Cobalt (`#1D4ED8`) outline with `2px` offset.
- **Ghost / Secondary:** Pure White Surface (`#FFFFFF`) with `1px solid #CBD2DB` border, Secondary Reading Ink (`#334050`) text, `36px` min-height (`6px 11px` padding); hover darkens border to `#1B2432` and text to `#141C27`; disabled state drops to `opacity: 0.45`.
- **Destructive:** Transparent fill with `1px solid #CBD2DB` border and Unfamiliar Rose Ink (`#881337`) label (`36px` min-height); hovering or arming confirmation fills with `#FECDD3` and `#F490A0` border.
- **Global Mask Toggle:** Lives in the Ink Navy header (`36px` min-height, `6px 11px` padding). Rests on `#FFFFFF` with `#1B2432` text and translucent white border (`rgba(248, 250, 252, 0.28)`); when active (`aria-pressed="true"`), switches to Fuzzy Lemon Wash (`#FEF08A`), Primary Reading Ink (`#141C27`), and `#E5C835` border over `180ms`.
- **Pronunciation Speak Trigger:** `38×38px` square icon button on `#FFFFFF` with `1px solid #E2E6EC` border (`#CBD2DB` on hover). While speaking, inverts to Ink Navy (`#1B2432`) with `#F8FAFC` icon.

### Chips & Badges
- **Filter & Toolbar Chips:** `32px` min-height, `2px` radius, `#FFFFFF` fill, `1px solid #CBD2DB` border, `0.75rem` semibold text with tabular mono count (`0.6875rem`). Selected/pressed chips invert to Ink Navy (`#1B2432`) with On-Dark White (`#F8FAFC`) text and icons (`150ms` transition).
- **Mastery Status Badges:** Non-interactive `2px`-radius tags (`4px 8px` padding, `0.75rem` semibold) pairing each mastery triad's wash fill, `1px` border, deep ink, and `13px` SVG shape mark (`●` / `◐` / `✓`).
- **Inline Grade Controls:** Three-column equal-width grid (`6px` gap in list rows, `40px` min-height; `8px` gap in flashcards, `46px` min-height). Rest on `#FFFFFF` with `#CBD2DB` borders; hover or selected state floods each button with its corresponding rose, lemon, or mint highlighter triad.

### Cards / Containers
- **Word Rows:** Full-bleed flat rows (`14px 16px` mobile, `16px 24px` desktop) on Reading Paper (`#FCFCFA`) separated by `1px solid #E2E6EC`. Clicking toggles inline expansion onto `#FFFFFF` framed by `1px` Ink Navy top/bottom borders while dimming siblings (`opacity: 0.78`, `#F3F4F0`).
- **Reading Sentence Box:** Nested `2px`-radius container (`10px 12px` padding) on Sentence Tint (`#F7F8F4`) with `1px solid #E2E6EC` border, displaying the English sentence (`0.875rem`, `1.65` line-height) with live highlighted headword and Chinese translation (`0.8125rem`, `#4A5768`).
- **Flashcard Stage:** Full-width `#FFFFFF` sheet (`min-height: 430px`, `16px 16px 18px` mobile, `24px` horizontal desktop) with bottom `1px` hairline, top `3px` progress bar, centered display headword, optional dashed sentence-hint preview, and bottom-pinned reveal/grading thumb zone.

### Inputs / Fields
- **Search Input:** Composite `38px`-high white box (`2px` radius, `1px solid #CBD2DB`, `0 8px 0 10px` padding) housing an `18px` muted magnifier SVG, borderless `0.875rem` search input, and `28×28px` clear button. Shifts border to Ink Navy (`#1B2432`) on `:focus-within`.
- **Batch Selector:** Native `<select>` styled with `appearance: none`, `38px` min-height, `2px` radius, `1px solid #CBD2DB`, `#FFFFFF` fill, `0.8125rem` text, custom right-aligned chevron (`right 8px`), constrained to `138px` max-width on mobile and `210px` on desktop.

### Navigation
- **Bottom Thumb Bar:** Fixed `58px` (plus `env(safe-area-inset-bottom)`) 2-column grid on `#FFFFFF` with a `1px solid #CBD2DB` top border (centered at `720px` max-width with side rails on desktop). Each tab stacks an `18px` SVG icon above a `0.75rem` semibold label (`3px` gap). Active tab displays a `2px` top border in Ink Navy (`#1B2432`), Ink Navy label, and Sentence Tint (`#F7F8F4`) fill.

### Signature Components
- **Live Highlighter Wash:** Inline `<mark>` styling (`display: inline-block`, `0 4px` padding, `2px` radius, `600` weight) painted inside original CET-6 reading sentences in the word's live mastery triad (`#FECDD3`/`#881337`, `#FEF08A`/`#6B3C0A`, `#BBF7D0`/`#14532D`), animated left-to-right over `220ms cubic-bezier(0.16, 1, 0.3, 1)` via `clip-path`.
- **Mastery Density Bar:** A `5px`-high horizontal bar (`2px` segment gaps, `rgba(255, 255, 255, 0.14)` track) inside the sticky Ink Navy header displaying proportional widths for unfamiliar (`#FB7185`), fuzzy (`#FACC15`), and mastered (`#4ADE80`) counts over `240ms`, paired directly below with `11px` shape legends and tabular monospace counts.

## Do's and Don'ts

### Do:
- **Do** pair every mastery color with its matching SVG shape (`●` unfamiliar, `◐` fuzzy, `✓` mastered) and calibrated deep ink token (`#881337`, `#6B3C0A`, `#14532D`) to preserve contrast and color-blind legibility.
- **Do** separate rows, controls, and panels with `1px` hairlines (`#E2E6EC` / `#CBD2DB`) and subtle tonal shifts (`#FCFCFA`, `#F7F8F4`, `#F3F4F0`, `#FFFFFF`) rather than shadows.
- **Do** keep corners sharp at `2px` (`--radius-xs`) across buttons, inputs, chips, badges, highlights, and sentence boxes so the sheet retains its printed-notebook precision.
- **Do** use `font-variant-numeric: tabular-nums` with the monospace stack for every counter, IPA phonetic string, part-of-speech tag, and date stamp.
- **Do** respect `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` on sticky/fixed mobile rails and keep primary thumb actions at `36px`–`46px` minimum height.
- **Do** honor `prefers-reduced-motion: reduce` by collapsing transitions and the highlighter sweep animation to `0.01ms`.

### Don't:
- **Don't** add `box-shadow` elevations, glowing cards, or background gradients anywhere in the interface; the sheet is strictly flat.
- **Don't** wrap individual vocabulary rows in detached rounded floating cards with gray gaps; keep them as a continuous `1px`-ruled reading list with inline focal isolation.
- **Don't** introduce pill-shaped (`9999px`) buttons or badges; pills break the crisp editorial paper-sheet geometry.
- **Don't** use mastery highlighter hues (rose, lemon, mint) for unrelated decorative accents, marketing banners, or generic UI states.
- **Don't** replace inline SVG icons with raw Unicode glyphs or emoji characters, and don't load external heavy webfont bundles that slow mobile cellular startup.
