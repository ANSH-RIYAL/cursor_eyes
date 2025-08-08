#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const puppeteer = require('puppeteer');

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { url: 'http://127.0.0.1:8008/', outDir: 'output/latest', viewport: { width: 1440, height: 900 }, waitIdleMs: 500 };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--url' && args[i + 1]) { out.url = args[++i]; }
    else if (a === '--outDir' && args[i + 1]) { out.outDir = args[++i]; }
    else if (a === '--viewport' && args[i + 1]) {
      const [w, h] = args[++i].split('x').map(Number);
      if (Number.isFinite(w) && Number.isFinite(h)) out.viewport = { width: w, height: h };
    }
    else if (a === '--waitIdleMs' && args[i + 1]) { out.waitIdleMs = Number(args[++i]) || 500; }
  }
  return out;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function prettyWrite(filePath, data) {
  const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  fs.writeFileSync(filePath, content, 'utf8');
}

function measureBytes(filePath) {
  try { return fs.statSync(filePath).size; } catch { return 0; }
}

async function waitForNetworkIdle(page, idleTime = 500, timeout = 3000) {
  let idleResolve;
  let idleTimer;
  const reset = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => idleResolve(), idleTime);
  };
  const watcher = new Promise((resolve) => { idleResolve = resolve; reset(); });

  const onRequest = () => reset();
  const onRequestFinished = () => reset();
  const onRequestFailed = () => reset();

  page.on('request', onRequest);
  page.on('requestfinished', onRequestFinished);
  page.on('requestfailed', onRequestFailed);

  const raced = Promise.race([
    watcher,
    new Promise((_, rej) => setTimeout(() => rej(new Error('waitForNetworkIdle timeout')), timeout))
  ]);

  try { await raced; } finally {
    page.off('request', onRequest);
    page.off('requestfinished', onRequestFinished);
    page.off('requestfailed', onRequestFailed);
    if (idleTimer) clearTimeout(idleTimer);
  }
}

async function run() {
  const startTs = Date.now();
  const args = parseArgs();
  const outDir = path.resolve(process.cwd(), args.outDir);
  ensureDir(outDir);

  const meta = {
    schemaVersion: '1.0.0',
    url: args.url,
    timestamp: new Date().toISOString(),
    viewport: { width: args.viewport.width, height: args.viewport.height, devicePixelRatio: 1 },
    timings: { totalMs: 0, waitIdleMs: args.waitIdleMs, serializeMs: 0, screenshotMs: 0 },
    counts: { nodes: 0, visibleNodes: 0, iframes: 0, shadowHosts: 0 },
    sizes: { domBytes: 0, stylesBytes: 0, layoutBytes: 0, screenshotBytes: 0 },
    success: false,
    error: null
  };

  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: args.viewport.width, height: args.viewport.height, deviceScaleFactor: meta.viewport.devicePixelRatio });

    const validUrl = new URL(args.url).toString();
    await page.goto(validUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await waitForNetworkIdle(page, args.waitIdleMs, 3000);

    const serializeStart = Date.now();

    const domData = await page.evaluate(() => {
      function getDomPath(el) {
        const path = [];
        let node = el;
        while (node && node.nodeType === Node.ELEMENT_NODE) {
          const tag = node.tagName;
          let index = 0;
          let sibling = node;
          while ((sibling = sibling.previousElementSibling) != null) {
            if (sibling.tagName === tag) index++;
          }
          let idPart = node.id ? `#${node.id}` : '';
          let classPart = node.className && typeof node.className === 'string' && node.className.trim() ? `.${node.className.trim().split(/\s+/).join('.')}` : '';
          const segment = `${tag}${idPart}${classPart}[${index}]`;
          path.unshift(segment);
          node = node.parentElement;
        }
        return path.join(' > ');
      }

      function shortSelector(el) {
        if (el.id) return `#${el.id}`;
        if (el.className && typeof el.className === 'string') {
          const firstClass = el.className.trim().split(/\s+/)[0];
          if (firstClass) return `${el.tagName.toLowerCase()}.${firstClass}`;
        }
        return el.tagName.toLowerCase();
      }

      const nodes = [];
      const uidMap = new Map();
      let uidCounter = 0;
      function uidFor(el) { let id = uidMap.get(el); if (!id) { id = `uid-${++uidCounter}`; uidMap.set(el, id); } return id; }

      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
      let current = walker.currentNode;
      while (current) {
        const el = current;
        const parent = el.parentElement;
        const node = {
          uid: uidFor(el),
          parentUid: parent ? uidFor(parent) : null,
          index: (() => { let idx = 0; let s = el; while ((s = s.previousElementSibling) != null) { if (s.tagName === el.tagName) idx++; } return idx; })(),
          tag: el.tagName,
          attributes: (() => { const obj = {}; for (const { name, value } of el.attributes) obj[name] = value; return obj; })(),
          textContent: el.textContent || '',
          domPath: getDomPath(el),
          selector: shortSelector(el),
          isShadowHost: !!el.shadowRoot,
          isIframe: el.tagName === 'IFRAME',
          isSvg: el.namespaceURI === 'http://www.w3.org/2000/svg'
        };
        if (node.isIframe) node.iframe = { src: el.getAttribute('src') || '' };
        nodes.push(node);
        current = walker.nextNode();
      }

      return { schemaVersion: '1.0.0', rootUid: uidFor(document.documentElement), nodes };
    });

    meta.counts.nodes = domData.nodes.length;
    meta.counts.iframes = domData.nodes.filter(n => n.isIframe).length;
    meta.counts.shadowHosts = domData.nodes.filter(n => n.isShadowHost).length;

    const stylesData = await page.evaluate(() => {
      const subsetProps = [
        'display','box-sizing','width','height','min-width','max-width','min-height','max-height',
        'margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left',
        'border-top-width','border-right-width','border-bottom-width','border-left-width',
        'position','top','right','bottom','left',
        'overflow','overflow-x','overflow-y',
        'z-index','opacity','visibility','pointer-events',
        'font-size','line-height','font-weight','font-family','color','background-color',
        'flex','flex-direction','flex-wrap','justify-content','align-items','align-content','gap','row-gap','column-gap',
        'grid-template-columns','grid-template-rows',
        'transform','transform-origin'
      ];

      const computedStyles = {};
      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
      let current = walker.currentNode;
      const uidMap = new Map();
      let uidCounter = 0;
      function uidFor(el) { let id = uidMap.get(el); if (!id) { id = `uid-${++uidCounter}`; uidMap.set(el, id); } return id; }

      while (current) {
        const el = current;
        const cs = getComputedStyle(el);
        const map = {};
        for (const p of subsetProps) map[p] = cs.getPropertyValue(p);
        computedStyles[uidFor(el)] = map;
        current = walker.nextNode();
      }
      return { schemaVersion: '1.0.0', computedStyles };
    });

    const layoutData = await page.evaluate(() => {
      function isVisible(el) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) return false;
        const rect = el.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) return false;
        return true;
      }

      const viewport = { width: window.innerWidth, height: window.innerHeight, devicePixelRatio: window.devicePixelRatio || 1 };
      const layoutBoxes = {};

      const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
      let current = walker.currentNode;
      const uidMap = new Map();
      let uidCounter = 0;
      function uidFor(el) { let id = uidMap.get(el); if (!id) { id = `uid-${++uidCounter}`; uidMap.set(el, id); } return id; }

      while (current) {
        const el = current;
        if (isVisible(el)) {
          const rect = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          const box = {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
            clientRect: { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom },
            zIndex: Number.isFinite(parseFloat(cs.zIndex)) ? parseFloat(cs.zIndex) : 0,
            isVisible: true,
            isInViewport: rect.bottom >= 0 && rect.right >= 0 && rect.top <= (window.innerHeight || 0) && rect.left <= (window.innerWidth || 0),
            isClippedByOverflow: false, // simplified in v1
            opacity: parseFloat(cs.opacity || '1'),
            hasTransform: cs.transform && cs.transform !== 'none'
          };
          layoutBoxes[uidFor(el)] = box;
        }
        current = walker.nextNode();
      }
      return { schemaVersion: '1.0.0', viewport, layoutBoxes };
    });

    const serializeEnd = Date.now();
    meta.timings.serializeMs = serializeEnd - serializeStart;

    // Screenshot
    const screenshotStart = Date.now();
    const screenshotPath = path.join(outDir, 'page.screenshot.png');
    await page.screenshot({ path: screenshotPath, fullPage: false, type: 'png' });
    meta.timings.screenshotMs = Date.now() - screenshotStart;

    // HTML
    const html = await page.content();

    // Write files
    prettyWrite(path.join(outDir, 'page.dom.json'), domData);
    prettyWrite(path.join(outDir, 'page.styles.json'), stylesData);
    prettyWrite(path.join(outDir, 'page.layout.json'), layoutData);
    prettyWrite(path.join(outDir, 'page.html'), '<!DOCTYPE html>\n' + html);

    // Sizes
    meta.sizes.domBytes = measureBytes(path.join(outDir, 'page.dom.json'));
    meta.sizes.stylesBytes = measureBytes(path.join(outDir, 'page.styles.json'));
    meta.sizes.layoutBytes = measureBytes(path.join(outDir, 'page.layout.json'));
    meta.sizes.screenshotBytes = measureBytes(screenshotPath);

    // Counts
    const visibleIds = Object.keys(layoutData.layoutBoxes);
    meta.counts.visibleNodes = visibleIds.length;

    meta.success = true;
    meta.timings.totalMs = Date.now() - startTs;
  } catch (err) {
    meta.success = false;
    meta.error = { errorCode: 'CAPTURE_ERROR', errorMessage: String(err && err.message ? err.message : err) };
    meta.timings.totalMs = Date.now() - startTs;
  } finally {
    prettyWrite(path.join(outDir, 'page.meta.json'), meta);
    if (browser) await browser.close();
  }
}

run().catch((e) => { console.error(e); process.exit(1); });