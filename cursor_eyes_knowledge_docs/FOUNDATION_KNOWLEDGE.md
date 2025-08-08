# FOUNDATION_KNOWLEDGE

## Build Philosophy
- Minimal, deterministic capture of rendered runtime state (no heuristics, no diffs).
- Standards-only extraction via Chrome DevTools Protocol (CDP) using Puppeteer/Playwright.
- Local-only, zero-auth assumptions for v1; benign environment; no cloud dependency.
- Single "latest" overwrite path for frictionless iteration.
- Human-verifiable screenshot accompanies structured JSON for trust and alignment.

## AI Agent Roles & Division of Labor
- Cursor: Implements/fixes code using the snapshot; reads artifacts from the fixed output path.
- ChatGPT: Plans/refines knowledge docs, crafts prompts, maintains consistency.
- Capture Tool (headless runner/extension): Captures snapshots; never edits application code.

## Development Rules & Constraints
- Default target URL: `http://127.0.0.1:8008/` (port selectable via CLI/config).
- Default viewport: 1440×900 for consistency across runs.
- Wait strategy: network idle for 500 ms (cap total wait at 3 s) before capture.
- v1 artifacts only: DOM/HTML, styles subset, layout boxes, meta, screenshot. No HAR/events/console.
- No authentication flows; no cross-origin scraping; single page context only.
- Stable filenames and schema versioning; always overwrite `latest/` in v1.

## Data Realism Principles
- Capture post-JS DOM (final rendered structure) including attributes and text content.
- Include a visibility flag for every node and bounding boxes for visible nodes.
- Include an essential computed style subset for every node to reason about layout/appearance.
- Preserve selector/DOM path and a stable node identifier to map across artifacts.

## External Service Integration
- Chrome/Chromium controlled via CDP.
- Node.js (≥18) with Puppeteer (or Playwright) for headless capture.
- Filesystem-only output (no remote I/O or uploads in v1).

## Quality Assurance Guidelines
- Validate JSON artifacts against schemas (dom/styles/layout/meta).
- Mandatory presence and basic sanity checks: node counts, visible counts, viewport match, file sizes.
- Typical end-to-end capture ≤3 s (single page); worst case ≤5 s.

## What We’re NOT Doing (v1)
- No authentication, HAR/network capture, event listeners, or runtime console logs.
- No multi-viewport, multi-tab, or cloud sync.
- No diffing or visual regression testing.

## Output Goals
- Produce these files per run in the fixed output directory:
  - `page.html`
  - `page.dom.json`
  - `page.styles.json`
  - `page.layout.json`
  - `page.meta.json`
  - `page.screenshot.png`
- Deterministic, repeatable outputs; total JSON ≤5 MB, screenshot ≤400 KB where possible.