# SCOPE_DOC

## One-line Summary
- Localhost page state snapshotter that outputs structured DOM/CSS/layout and a screenshot to a fixed path for Cursor to consume.

## What We're Building
- **Functionality Overview:** One-click/one-command capture of rendered state at a target URL (default `http://127.0.0.1:8008/`).
- **Input Behavior:** URL, viewport, output path, network-idle timeout (port selectable).
- **Output Behavior:** Overwrite `output/latest/` with the artifacts and optional manifest.
- **Core Logic Description:** Attach to CDP → wait (network idle) → serialize DOM/attributes/text → compute styles subset → compute element bounding boxes → save files → screenshot.
- **Intelligent Processing:** None beyond visibility/style subset extraction.

## What We're NOT Building
- Authentication, HAR/events, console logs, multi-viewport/multi-tab, cloud sync, diffing, visual regression.

## External Dependencies
- Chrome/Chromium, Node 18+, Puppeteer (or Playwright).
- Local filesystem write permissions.

## Performance Requirements
- **Capture Time:** ≤3 s typical; ≤5 s worst-case (single-page).
- **Concurrency:** Single capture at a time (v1).
- **Resource Usage:** Memory ≤300 MB during capture.
- **Artifact Sizes:** Total JSON ≤5 MB; screenshot ≤400 KB.

## Single Feature Use Case
- User runs capture; tool writes to the fixed path; user gives Cursor that path; Cursor uses it to resolve UI/layout issues.

## Development Phases
### Phase 1: Core Logic + Data Structures
- **Backend Checklist:** Implement headless capture; write DOM/HTML, styles subset, layout, meta, screenshot.
- **Frontend Checklist:** None (v1 is headless only).
- **External Integration:** CDP via Puppeteer; no third-party services.

### Phase 2: Enhanced Features
- **Backend Checklist:** Optional manifest + schema versioning, CLI flags, better error messages.
- **Frontend Checklist:** None.
- **Integration Enhancement:** Stable output contracts; path configurability.

### Phase 3: Quality & Optimization
- **Backend Checklist:** Large DOM handling, optional archives; minor performance tuning.
- **Frontend Checklist:** Optional minimal UI for manual triggering (future).
- **Testing & Validation:** JSON schema validation and sanity checks.

## Real Data Requirements
- **Example Data Structures:** Post-JS DOM tree with node attributes and text; styles subset for all nodes; layout boxes for visible nodes; meta with schemaVersion/url/timing.
- **Expected Data Sources:** Live rendered page via CDP.
- **Data Relationships:** Node `uid`/`domPath` maps across dom/styles/layout.
- **Data Validation:** Cross-check counts; ensure required fields present; sizes within budgets.