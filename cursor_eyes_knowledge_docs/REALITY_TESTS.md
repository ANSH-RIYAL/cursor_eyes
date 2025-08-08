# REALITY_TESTS

## Sample Data Payloads

### Request Example (CLI/config)
```json
{
  "url": "http://127.0.0.1:8008/",
  "viewport": { "width": 1440, "height": 900 },
  "waitIdleMs": 500,
  "outDir": "output/latest"
}
```

### Meta Response Example (`page.meta.json`)
```json
{
  "schemaVersion": "1.0.0",
  "url": "http://127.0.0.1:8008/",
  "timestamp": "2025-01-01T12:00:00Z",
  "viewport": { "width": 1440, "height": 900, "devicePixelRatio": 2 },
  "timings": { "totalMs": 1850, "waitIdleMs": 500, "serializeMs": 900, "screenshotMs": 150 },
  "counts": { "nodes": 4821, "visibleNodes": 1342, "iframes": 1, "shadowHosts": 0 },
  "sizes": { "domBytes": 420000, "stylesBytes": 380000, "layoutBytes": 210000, "screenshotBytes": 320000 },
  "success": true,
  "error": null
}
```

---

## Artifact Contracts (Exact Structures)

This section defines the exact JSON structures we will generate in v1. All files are UTF-8 encoded, pretty-printed with 2-space indentation. Numeric geometry is unitless pixels; CSS values are strings (e.g., "16px"). Linkage across files is via `uid`.

### 1) `page.dom.json`
Represents the post-JS DOM as a flat list of element nodes. Text nodes are not separate entries; instead, element nodes include `textContent` (trimmed, may be empty). Shadow DOM is not traversed in v1; shadow hosts are flagged. Iframes are not traversed; iframe elements include minimal metadata.

```json
{
  "schemaVersion": "1.0.0",
  "rootUid": "uid-1",
  "nodes": [
    {
      "uid": "uid-1",
      "parentUid": null,
      "index": 0,
      "tag": "HTML",
      "attributes": {},
      "textContent": "",
      "domPath": "HTML[0]",
      "selector": "html",
      "isShadowHost": false,
      "isIframe": false,
      "isSvg": false
    },
    {
      "uid": "uid-2",
      "parentUid": "uid-1",
      "index": 0,
      "tag": "BODY",
      "attributes": { "class": "app" },
      "textContent": "",
      "domPath": "HTML[0] > BODY[0]",
      "selector": "body.app",
      "isShadowHost": false,
      "isIframe": false,
      "isSvg": false
    },
    {
      "uid": "uid-3",
      "parentUid": "uid-2",
      "index": 0,
      "tag": "DIV",
      "attributes": { "id": "header", "class": "site-header" },
      "textContent": "Welcome",
      "domPath": "HTML[0] > BODY[0] > DIV#header.site-header[0]",
      "selector": "#header.site-header",
      "isShadowHost": false,
      "isIframe": false,
      "isSvg": false
    },
    {
      "uid": "uid-4",
      "parentUid": "uid-2",
      "index": 1,
      "tag": "IFRAME",
      "attributes": { "src": "https://example.com/embed" },
      "textContent": "",
      "domPath": "HTML[0] > BODY[0] > IFRAME[1]",
      "selector": "iframe[src=\"https://example.com/embed\"]",
      "isShadowHost": false,
      "isIframe": true,
      "iframe": { "src": "https://example.com/embed" },
      "isSvg": false
    },
    {
      "uid": "uid-5",
      "parentUid": "uid-2",
      "index": 2,
      "tag": "DIV",
      "attributes": { "id": "card", "class": "card" },
      "textContent": "This content may overflow",
      "domPath": "HTML[0] > BODY[0] > DIV#card.card[2]",
      "selector": "#card.card",
      "isShadowHost": false,
      "isIframe": false,
      "isSvg": false
    }
  ]
}
```

Notes
- `index` is the zero-based position among element siblings.
- `selector` is a best-effort short selector; not guaranteed unique.
- Attributes include common HTML attributes as present in the live DOM.

### 2) `page.styles.json`
Computed style subset for every node, keyed by `uid`. Property names are standard CSS property names in kebab-case. Values are strings as returned by `getComputedStyle` (e.g., "16px", "block", "auto"). The subset is fixed in v1 for stability:
- Box model: `display`, `box-sizing`, `width`, `height`, `min-width`, `max-width`, `min-height`, `max-height`, `margin-top/right/bottom/left`, `padding-top/right/bottom/left`, `border-top/ right/ bottom/ left-width`
- Positioning: `position`, `top`, `right`, `bottom`, `left`
- Overflow & clipping: `overflow`, `overflow-x`, `overflow-y`
- Stacking & visibility: `z-index`, `opacity`, `visibility`, `pointer-events`
- Typography & colors: `font-size`, `line-height`, `font-weight`, `font-family`, `color`, `background-color`
- Flex/grid subset: `flex`, `flex-direction`, `flex-wrap`, `justify-content`, `align-items`, `align-content`, `gap`, `row-gap`, `column-gap`, `grid-template-columns`, `grid-template-rows`
- Transforms: `transform`, `transform-origin`

Example:
```json
{
  "schemaVersion": "1.0.0",
  "computedStyles": {
    "uid-3": {
      "display": "block",
      "position": "relative",
      "box-sizing": "border-box",
      "width": "auto",
      "height": "auto",
      "margin-top": "0px",
      "margin-right": "0px",
      "margin-bottom": "16px",
      "margin-left": "0px",
      "padding-top": "8px",
      "padding-right": "12px",
      "padding-bottom": "8px",
      "padding-left": "12px",
      "border-top-width": "0px",
      "border-right-width": "0px",
      "border-bottom-width": "1px",
      "border-left-width": "0px",
      "overflow": "visible",
      "z-index": "auto",
      "opacity": "1",
      "visibility": "visible",
      "pointer-events": "auto",
      "font-size": "20px",
      "line-height": "24px",
      "font-weight": "600",
      "font-family": "-apple-system, system-ui",
      "color": "rgb(17, 24, 39)",
      "background-color": "rgba(0, 0, 0, 0)",
      "flex": "0 1 auto",
      "flex-direction": "row",
      "justify-content": "flex-start",
      "align-items": "stretch",
      "gap": "0px",
      "transform": "none"
    },
    "uid-5": {
      "display": "block",
      "position": "relative",
      "box-sizing": "border-box",
      "width": "300px",
      "height": "150px",
      "overflow": "hidden",
      "z-index": "10",
      "opacity": "1",
      "visibility": "visible",
      "pointer-events": "auto",
      "font-size": "14px",
      "line-height": "20px",
      "color": "rgb(31, 41, 55)",
      "background-color": "rgb(255, 255, 255)",
      "transform": "translate(0px, 0px)"
    }
  }
}
```

### 3) `page.layout.json`
Geometry and visibility for visible nodes, keyed by `uid`. Only nodes with a non-zero box or that participate in layout are included. Values are numeric pixels and booleans.

```json
{
  "schemaVersion": "1.0.0",
  "viewport": { "width": 1440, "height": 900, "devicePixelRatio": 2 },
  "layoutBoxes": {
    "uid-3": {
      "x": 0,
      "y": 0,
      "width": 1440,
      "height": 56,
      "clientRect": { "top": 0, "left": 0, "right": 1440, "bottom": 56 },
      "zIndex": 0,
      "isVisible": true,
      "isInViewport": true,
      "isClippedByOverflow": false,
      "opacity": 1,
      "hasTransform": false
    },
    "uid-5": {
      "x": 24,
      "y": 80,
      "width": 300,
      "height": 150,
      "clientRect": { "top": 80, "left": 24, "right": 324, "bottom": 230 },
      "zIndex": 10,
      "isVisible": true,
      "isInViewport": true,
      "isClippedByOverflow": true,
      "opacity": 1,
      "hasTransform": true
    }
  }
}
```

Notes
- `zIndex` is numeric where resolved; if not resolvable, we will report `0` and defer to styles' `z-index` string.
- `isVisible` is a simple heuristic: non-zero size, `visibility != hidden`, `display != none`, and `opacity > 0`.
- `isClippedByOverflow` considers nearest ancestor overflow settings.

### 4) `page.html`
Full HTML markup after scripts run. Example (truncated):
```html
<!DOCTYPE html>
<html class="">
  <head>
    <meta charset="utf-8" />
    <title>dependency_web</title>
  </head>
  <body class="app">
    <div id="header" class="site-header">Welcome</div>
    <iframe src="https://example.com/embed"></iframe>
    <div id="card" class="card">This content may overflow</div>
  </body>
</html>
```

### 5) `page.screenshot.png`
- Full-page screenshot PNG of the rendered document (or viewport-only if full-page is not feasible). Default: viewport-only at 1440×900. File size target ≤400 KB.

---

## Linking Across Artifacts (uid contract)
- `uid` is a stable opaque identifier within a single snapshot. It links the same element across `page.dom.json`, `page.styles.json`, and `page.layout.json`.
- Not all `uid`s in `page.dom.json` will appear in `page.layout.json` (hidden/offscreen/zero-size elements are omitted from layout). All `uid`s in `page.layout.json` must exist in `page.dom.json`.
- Every `uid` in `page.styles.json` must exist in `page.dom.json`.

---

## Special Cases (Examples)

### Hidden Element (display: none)
- Present in `page.dom.json` with `textContent` (possibly empty).
- Present in `page.styles.json` with `display: "none"` and possibly `visibility: "hidden"`.
- Absent from `page.layout.json`.

```json
{
  "uid": "uid-6",
  "tag": "DIV",
  "attributes": { "id": "hidden" },
  "textContent": "",
  "domPath": "HTML[0] > BODY[0] > DIV#hidden[3]",
  "selector": "#hidden",
  "isShadowHost": false,
  "isIframe": false,
  "isSvg": false
}
```

### Iframe Placeholder
- Recorded as an element in `page.dom.json` with `isIframe: true` and `iframe.src`.
- Has a layout box in `page.layout.json` (position/size of the frame).
- Styles recorded as usual in `page.styles.json`.
- We do NOT traverse inside the iframe in v1.

```json
{
  "uid": "uid-4",
  "isIframe": true,
  "iframe": { "src": "https://example.com/embed" }
}
```

### Shadow Host Note
- Shadow roots are NOT traversed. Shadow host element is flagged with `isShadowHost: true`. No special structure beyond the flag in v1.

```json
{
  "uid": "uid-7",
  "tag": "CUSTOM-EL",
  "isShadowHost": true
}
```

---

## Critical User Flows
- **Primary:** Run capture → artifacts in `output/latest/` → provide path to Cursor.
- **Error:** Page unreachable/timeout → write `page.meta.json` with `success=false` and `error` details; avoid corrupt partials.
- **Recovery:** Start local app → rerun capture → `latest/` overwritten.

## Performance Test Scenarios
- Small page (<2k nodes): <1.5 s total.
- Medium page (2k–10k nodes): <3 s total.
- Large page (10k–50k nodes): <5 s total.
- Memory ≤300 MB peak.

## Expected Behavior on Failure
- **Tool:** Exit non-zero; write `page.meta.json` with `success=false`, `errorCode`, `errorMessage`, and timings; do not leave stale partial files.
- **Frontend:** N/A in v1.

## Quality Assurance Requirements
- JSON schema validation for dom/styles/layout/meta.
- Cross-check counts: dom node count present; visible nodes have layout boxes.
- Screenshot exists and matches viewport dimensions.
- Artifact sizes within budgets (JSON ≤5 MB total; screenshot ≤400 KB).