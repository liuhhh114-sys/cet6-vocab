---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["styles.css","app.js"]
---

# Surface Brief — CET-6 Reading Vocabulary Notebook (`index.html`)

- **Scope:** Mobile-first web application (`index.html`, `styles.css`, `app.js`, `data/words.json`)
- **Visitor Mode:** Operate (single-user daily CET-6 reading vocabulary review on mobile)
- **Audience & Job:** Chinese university student reviewing unfamiliar CET-6 reading words extracted from screenshots in short one-handed mobile sessions.
- **Core Tasks:** Scan words, toggle global or per-word Chinese meaning masking for active recall, listen to pronunciation, expand reading sentence context, grade mastery (`生疏` / `模糊` / `已掌握`), filter by mastery/batch/search, and switch to Flashcard self-test mode.
- **Constraints:** Zero build step (static HTML/CSS/JS + JSON), GitHub Pages deployable, fast cellular load, `localStorage` persistence, authentic clearly labeled starter batch (`示例批次 · 六级高频阅读`).

## Direction contract

- **THESIS:** The mobile vocabulary list behaves like an annotated CET-6 reading sheet—instead of generic white cards on gray, each word inside its original reading sentence carries a live translucent highlighter wash matching its mastery level.
- **OWN-WORLD:** Deep ink-navy header rail (`#1B2432`), crisp daylight-white reading paper (`#FCFCFA`), cool tinted utility shelf (`#F3F4F0`), 1px crisp structural hairlines (`#E2E6EC`) with zero fuzzy drop shadows, three calibrated highlighter washes (`#FECDD3` rose for unfamiliar, `#FEF08A` lemon for fuzzy, `#BBF7D0` mint for mastered) paired with distinct shape marks (`●` / `◐` / `✓`), and crisp system sans + tabular monospace metadata.
- **STORY:** The user opens the URL on their phone, immediately sees their mastery distribution in the compact top density bar, toggles global meaning masking with one thumb tap, taps a word to isolate it (gently dimming sibling rows without heavy modals), reads the highlighted word inside its CET-6 sentence, taps to hear pronunciation, marks mastery, or switches to Flashcard mode at the bottom thumb bar.
- **FIRST VIEWPORT:** Fixed 390×844-first mobile shell: compact ink-navy header with title, current batch badge, global mask toggle button, 3-segment mastery density bar, and tabular counts; muted control shelf with search input, mastery filter chips, and batch selector; vertical 1px-ruled word list with active-row focal expansion and inline 3-state grading; fixed 58px bottom thumb navigation switching between List Mode (`词表速刷`) and Flashcard Mode (`闪卡自测`). On desktop, centers cleanly within a focused reading-sheet column with quick keyboard shortcuts.
- **FORM:** Highlighter-Annotated Reading Sheet (荧光精读批注本), grounded candidate #6, seed:dbcb238a5d6ca6dd. Raised by `rw-centre-rail-reference-setting` (1px crisp hairlines & shape+color state marks), `pop-culture-shelf-streaming-title-card-wall` (inline active-row focal isolation without modals), and `notation-diagram-systems-star-atlas` (0.3-second mastery density bar & visual weight ramp).
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
