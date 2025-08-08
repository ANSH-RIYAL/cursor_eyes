# AGENT_PROMPT_MAP

## ChatGPT Prompt Templates
- "Review the snapshot at `<absolute path to output/latest/>` and propose minimal, high-signal prompts for Cursor to resolve layout issues in the referenced files. Keep edits minimal and targeted."

## Cursor Prompts (Snapshot-Driven)
- "Open `<path>/page.meta.json` and confirm `schemaVersion`, `url`, and `viewport`. If `success` is false, report the `error` and stop."
- "Open `<path>/page.layout.json`. Identify elements with overlapping bounding boxes, off-canvas positions (negative or > viewport), or zero-size. List their `uid` and `selector`/`domPath`."
- "Open `<path>/page.styles.json` for those `uid`s. Suggest CSS edits to resolve the issues while preserving semantics (avoid deleting components). Reference selectors as found in `page.dom.json`."
- "Map `uid`/`domPath` to project CSS/HTML files. Implement targeted edits. Do not refactor unrelated code or move files."
- "Re-run the snapshot tool and verify that bounding boxes and computed styles reflect the intended fix."

## Replit Prompts (later; not required for v1)
- Omitted in v1.

## Integration Prompts
- "Using selectors from `page.dom.json`, locate the corresponding HTML/CSS sources. Apply minimal edits to fix the specific layout problems reported in `page.layout.json`. Validate by re-capturing."

## Override Flags (v1)
- None enabled in v1 (no frameworks/auth/real-time).