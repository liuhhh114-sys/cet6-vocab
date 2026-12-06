# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS, and vanilla JavaScript with an external JSON word bank (`data/words.json`), zero build step, hosted in a dedicated public GitHub repository (`cet6-vocab`) and deployed via GitHub Pages for instant mobile access and fast word updates.

## Users

A Chinese university student preparing for the CET-6 (大学英语六级) exam, practicing reading comprehension passages and reviewing unfamiliar words primarily on a smartphone (one-handed mobile sessions during commutes, breaks, or post-practice review).

## Product Purpose

Provide a lightweight, personal CET-6 reading vocabulary notebook that turns words captured from reading practice screenshots into an immediately reviewable mobile web app. Success means the user can open one URL on their phone anytime, scan and self-test newly captured reading words quickly, track mastery per word locally, and see new batches appear seconds after the AI extracts them from screenshots and pushes to GitHub.

## Positioning

A zero-friction AI-fed personal reading lexicon: instead of manually typing definitions or navigating bloated exam-prep suites, the user sends screenshots of CET-6 reading passages/notes to the AI, which extracts each word with its exact reading context and pushes it straight into a distraction-free mobile study sheet.

## Operating Context

- **Capture workflow:** User sends photos/screenshots of CET-6 reading unfamiliar words to AI -> AI extracts structured entries into `data/words.json` -> AI commits and pushes to GitHub -> GitHub Pages publishes automatically.
- **Study workflow (mobile-first, one-handed):**
  - Default **List Mode (词表速刷):** Vertical scannable list with global/individual hide-and-reveal for Chinese definitions, quick mastery tagging (`生疏` / `模糊` / `已掌握`), English pronunciation (Web Speech API), search, and filtering by mastery status or capture batch/date/passage.
  - **Flashcard Mode (闪卡自测):** Focused one-word-at-a-time self-test card with tap-to-reveal meaning & reading context, pronunciation, and immediate mastery grading, synced with the same local progress store.
- **Persistence:** Mastery status and review history are stored locally on the user's device via `localStorage` (with JSON export/import backup optional if helpful, no backend or login required).

## Capabilities and Constraints

- **Per-word entry schema (精读增强):**
  - Word (spelling)
  - Phonetic (IPA) + tap-to-speak audio pronunciation
  - Part of speech & CET-6 context-accurate Chinese meaning
  - Original reading sentence / high-frequency collocation (阅读原句/搭配)
  - Batch / source tag (e.g. `2024.06 真题阅读1`, date added)
- **Initial state:** No user screenshots have been sent yet; the initial release should include a small, clearly labeled starter set of authentic CET-6 high-frequency reading words (or sample batch clearly marked as示例批次) so the user can immediately experience and test every feature on mobile before replacing/appending their own batches.
- **Constraints:** Pure static assets, fast load on mobile cellular networks, works reliably on iOS Safari and Android mobile browsers, no external backend dependencies, safe offline/poor-network fallback for fonts and speech synthesis.

## Evidence on Hand

- No user word screenshots provided yet; starter demonstration entries must be authentic CET-6 reading vocabulary clearly labeled as a starter/sample batch (`示例批次 · 六级高频阅读`) so it is never mistaken for the user's own uploaded screenshots.

## Product Principles

1. **One-handed mobile speed first:** Every primary action (reveal meaning, pronounce, mark mastery, switch filter/mode) must sit comfortably within thumb reach with instant feedback.
2. **Active recall over passive reading:** Definitions stay effortlessly hideable (individually or globally) so the user tests memory before peeking.
3. **Context anchors memory:** Each word links back to its CET-6 reading sentence/collocation and passage batch, preserving the exam context where it was encountered.
4. **Effortless AI-to-Pages publishing:** Adding a new screenshot batch only requires appending clean JSON entries and running `git push`—no build pipelines or database migrations.
