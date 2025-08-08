# STRUCTURE_MAP

## Directory Layout (Tool Side)
```
/
├── capture/                 # Headless runner (Node + Puppeteer)
├── schemas/                 # JSON schemas for dom/styles/layout/meta
├── config/                  # Defaults: URL, viewport, wait strategy
├── output/
│   ├── latest/              # Fixed overwrite target (v1)
│   └── archives/            # Optional timestamped runs (off by default)
└── docs/                    # Knowledge docs, usage
```

## Layer Responsibilities
- **capture:** CDP attach, extraction, serialization, writing artifacts.
- **schemas:** Validation source of truth for JSON artifacts.
- **config:** User-tunable defaults (URL `http://127.0.0.1:8008/`, viewport 1440×900, waitIdleMs 500).
- **output:** Artifacts consumed by Cursor.

## API Integration Rules (CLI/Config)
- Required: `--url` (default `http://127.0.0.1:8008/`), `--outDir` (default `output/latest/`).
- Optional: `--viewport 1440x900`, `--waitIdleMs 500`, `--screenshotQuality 0.7`.
- Always overwrite `output/latest/` in v1.

## Static File Serving
- N/A for the tool; test app serves at the chosen localhost URL.

## Cursor/Replit Constraints
- Stable artifact names: `page.html`, `page.dom.json`, `page.styles.json`, `page.layout.json`, `page.meta.json`, `page.screenshot.png`.
- Include `schemaVersion` in `page.meta.json` for compatibility.

## External Service Integration
- Chrome/Chromium via CDP only; no external APIs in v1.

## Project Setup Tips
- Pin Node and Puppeteer versions; use headless “new” mode.
- Ensure Chrome installed and accessible; macOS permissions for screenshots if needed.

## Frontend Integration Entry Point
- Not applicable in v1 (no UI). Optional minimal UI can trigger the same capture entry point later.