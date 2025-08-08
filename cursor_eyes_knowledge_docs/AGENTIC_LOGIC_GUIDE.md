# AGENTIC_LOGIC_GUIDE

## Intelligent Processing Patterns

### Context Management Architecture
- Single-snapshot model: `output/latest/` is the source of truth; each run overwrites it.
- Include `schemaVersion` in `page.meta.json` to maintain compatibility.
- Ingestion order for agents: meta → layout → styles → dom → screenshot.
- Keep consumption bounded: agents open files from disk rather than pasting large JSON into chat.

### Decision Making & Classification
- Prioritize geometry/visibility issues first (off-canvas, overlap, zero-size, z-index, overflow, position).
- Then address typography/spacing (font size, line-height, margins/padding, gap, grid/flex config).
- Prefer edits to shared selectors to fix many elements at once; avoid per-node hacks.

### Response Generation & Validation
- Propose minimal CSS/HTML edits with precise selectors; avoid destructive refactors.
- Validate by re-running capture and checking bounding boxes/visibility changes.
- If fixes regress other components, favor container/layout adjustments over element-specific overrides.

## External Service Integration
- None in v1 beyond Chrome/CDP; no AI calls from the tool.

## Error Handling & Resilience
- If capture fails (per `page.meta.json`), fix application/runtime issues first, then recapture.
- Avoid partial writes; always ensure `page.meta.json` reflects success/failure.

## Performance Optimization
- Styles subset per node to control JSON size; compress screenshot; omit HAR/events in v1.
- Avoid traversing iframes/shadow roots; record placeholders/hosts only.

## Testing Intelligent Logic (lightweight v1)
- Manual sanity only: artifact presence, counts, viewport match, basic timing within budget.
- No bureaucratic tests until core features are stable.