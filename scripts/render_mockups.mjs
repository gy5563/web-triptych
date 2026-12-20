#!/usr/bin/env node
/**
 * Zero-dependency headless Chrome/Chromium CDP renderer for web-triptych.
 * Renders all *.html files in a pages directory into lossless @2x PNGs and writes manifest.json.
 *
 * Usage:
 *   node render_mockups.mjs --pages <variant/_dev/pages> --out <variant> [options]
 *
 * Options:
 *   --pages <dir>          Directory containing numbered *.html files (required)
 *   --out <dir>            Output directory for final PNGs (required)
 *   --serve-root <dir>     Root directory served over local HTTP (default: parent of variant or pages)
 *   --manifest <file>      Path to write JSON audit manifest (default: <out>/_dev/manifest.json)
 *   --viewports <list>     Comma-separated: desktop,mobile (default: desktop,mobile)
 *   --scale <num>          Device scale factor for Retina output (default: 2)
 *   --max-height <px>      Max logical capture height per page (default: 16000)
 *   --settle-ms <ms>       Extra settle wait after load + fonts (default: 350)
 *   --chrome <path>        Explicit Chrome/Chromium binary path (or env CHROME_BIN)
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const VIEWPORT_PRESETS = {
  desktop: { name: 'desktop', width: 1440, height: 900, mobile: false },
  mobile: { name: 'mobile', width: 390, height: 844, mobile: true },
  tablet: { name: 'tablet', width: 834, height: 1112, mobile: true },
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

function parseArgs(argv) {
  const args = {
    viewports: 'desktop,mobile',
    scale: 2,
    maxHeight: 16000,
    settleMs: 350,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--pages') { args.pages = v; i++; }
    else if (k === '--out') { args.out = v; i++; }
    else if (k === '--serve-root') { args.serveRoot = v; i++; }
    else if (k === '--manifest') { args.manifest = v; i++; }
    else if (k === '--viewports') { args.viewports = v; i++; }
    else if (k === '--scale') { args.scale = Number(v); i++; }
    else if (k === '--max-height') { args.maxHeight = Number(v); i++; }
    else if (k === '--settle-ms') { args.settleMs = Number(v); i++; }
    else if (k === '--chrome') { args.chrome = v; i++; }
    else if (k === '--help' || k === '-h') {
      console.log('Usage: node render_mockups.mjs --pages <dir> --out <dir> [--serve-root <dir>] [--manifest <file>] [--viewports desktop,mobile] [--scale 2]');
      process.exit(0);
    }
  }
  if (!args.pages || !args.out) {
    console.error('Error: --pages and --out are required.');
    process.exit(2);
  }
  return args;
}

function findPlaywrightChromium() {
  const home = os.homedir();
  const cacheDirs = [
    path.join(home, 'Library', 'Caches', 'ms-playwright'),
    path.join(home, '.cache', 'ms-playwright'),
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : '',
  ].filter(Boolean);

  for (const dir of cacheDirs) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir).filter((e) => e.startsWith('chromium-')).sort().reverse();
    for (const entry of entries) {
      const base = path.join(dir, entry);
      const candidates = [
        path.join(base, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
        path.join(base, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(base, 'chrome-linux', 'chrome'),
        path.join(base, 'chrome-win', 'chrome.exe'),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
  }
  return null;
}

function findChromeBinary(explicit) {
  const candidates = [
    explicit,
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    findPlaywrightChromium(),
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error('No Chrome/Chromium binary found. Install Chrome/Chromium or set CHROME_BIN.');
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const resolvedRoot = path.resolve(rootDir);
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
        const filePath = path.resolve(resolvedRoot, relPath);
        if (!filePath.startsWith(resolvedRoot + path.sep) && filePath !== resolvedRoot) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          if (relPath === 'favicon.ico') {
            res.writeHead(204);
            res.end();
            return;
          }
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, root: resolvedRoot });
    });
  });
}

function launchChrome(chromeBin, userDataDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(chromeBin, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-default-apps',
      '--no-first-run',
      '--hide-scrollbars',
      '--mute-audio',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderrBuf = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        proc.kill('SIGKILL');
        reject(new Error(`Timed out waiting for Chrome DevTools. Stderr: ${stderrBuf}`));
      }
    }, 20000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m && !settled) {
        settled = true;
        clearTimeout(timer);
        const wsUrl = m[1];
        const u = new URL(wsUrl);
        resolve({ proc, port: Number(u.port), browserWsUrl: wsUrl });
      }
    });

    proc.on('exit', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Chrome exited early (${code}). Stderr: ${stderrBuf}`));
      }
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (err) => reject(err));
      this.ws.addEventListener('message', (evt) => {
        const msg = JSON.parse(typeof evt.data === 'string' ? evt.data : evt.data.toString('utf8'));
        if (msg.id) {
          const p = this.pending.get(msg.id);
          if (p) {
            this.pending.delete(msg.id);
            if (msg.error) p.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
            else p.resolve(msg.result);
          }
        } else if (msg.method) {
          const fns = this.listeners.get(msg.method);
          if (fns) {
            for (const fn of [...fns]) fn(msg.params || {});
          }
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
    return () => this.listeners.get(method)?.delete(fn);
  }

  once(method, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const off = this.on(method, (params) => {
        clearTimeout(t);
        off();
        resolve(params);
      });
      const t = setTimeout(() => {
        off();
        reject(new Error(`Timeout waiting for CDP event ${method}`));
      }, timeoutMs);
    });
  }

  close() {
    try { this.ws?.close(); } catch {}
  }
}

function readPngDimensions(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function getPageWsUrl(debugPort) {
  const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
  const targets = await res.json();
  const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (page) return page.webSocketDebuggerUrl;
  const created = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
  const target = await created.json();
  return target.webSocketDebuggerUrl;
}

async function main() {
  if (typeof WebSocket !== 'function' || typeof fetch !== 'function') {
    throw new Error('Node.js >= 22 with native WebSocket and fetch is required.');
  }
  const args = parseArgs(process.argv);
  const pagesDir = path.resolve(args.pages);
  const outDir = path.resolve(args.out);
  const serveRoot = path.resolve(args.serveRoot || path.dirname(outDir));
  const manifestPath = path.resolve(args.manifest || path.join(outDir, '_dev', 'manifest.json'));

  if (!fs.existsSync(pagesDir)) {
    throw new Error(`Pages directory does not exist: ${pagesDir}`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });

  const htmlFiles = fs.readdirSync(pagesDir)
    .filter((f) => f.endsWith('.html') || f.endsWith('.htm'))
    .sort();

  if (htmlFiles.length === 0) {
    throw new Error(`No .html files found in ${pagesDir}`);
  }

  const viewports = args.viewports.split(',').map((s) => s.trim()).filter(Boolean).map((name) => {
    const preset = VIEWPORT_PRESETS[name];
    if (!preset) throw new Error(`Unknown viewport '${name}'. Allowed: ${Object.keys(VIEWPORT_PRESETS).join(', ')}`);
    return preset;
  });

  const chromeBin = findChromeBinary(args.chrome);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-design-render-'));
  const { server, port: httpPort, root: resolvedServeRoot } = await startStaticServer(serveRoot);

  let chromeProc = null;
  let cdp = null;
  try {
    const chrome = await launchChrome(chromeBin, userDataDir);
    chromeProc = chrome.proc;
    const pageWsUrl = await getPageWsUrl(chrome.port);
    cdp = new CDPClient(pageWsUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');

    let currentConsoleErrors = [];
    let currentFailedLocalAssets = [];

    cdp.on('Runtime.exceptionThrown', (p) => {
      const txt = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Uncaught exception';
      currentConsoleErrors.push(txt);
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const txt = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ').trim();
        currentConsoleErrors.push(txt || 'console.error');
      }
    });
    cdp.on('Log.entryAdded', (p) => {
      if (p.entry?.level === 'error') {
        currentConsoleErrors.push(p.entry.text || 'Log error');
      }
    });
    cdp.on('Network.loadingFailed', (p) => {
      if (p.blockedReason || p.errorText) {
        currentFailedLocalAssets.push({ type: p.type, errorText: p.errorText || p.blockedReason });
      }
    });

    const renders = [];

    for (const file of htmlFiles) {
      const absHtml = path.join(pagesDir, file);
      const relFromRoot = path.relative(resolvedServeRoot, absHtml).split(path.sep).map(encodeURIComponent).join('/');
      if (relFromRoot.startsWith('..')) {
        throw new Error(`HTML file ${absHtml} is outside --serve-root ${resolvedServeRoot}`);
      }
      const stem = file.replace(/\.html?$/i, '');
      const isStyleTile = stem.startsWith('00-');
      const pageViewports = isStyleTile ? [VIEWPORT_PRESETS.desktop] : viewports;

      for (const vp of pageViewports) {
        currentConsoleErrors = [];
        currentFailedLocalAssets = [];

        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: args.scale,
          mobile: vp.mobile,
        });

        const url = `http://127.0.0.1:${httpPort}/${relFromRoot}`;
        const loadPromise = cdp.once('Page.loadEventFired', 25000);
        await cdp.send('Page.navigate', { url });
        await loadPromise;

        const evalRes = await cdp.send('Runtime.evaluate', {
          awaitPromise: true,
          returnByValue: true,
          expression: `(async () => {
            const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
            if (document.fonts && document.fonts.ready) {
              await Promise.race([document.fonts.ready, timeout(5000)]);
            }
            const imgs = Array.from(document.images || []);
            await Promise.race([
              Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }))),
              timeout(5000)
            ]);
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            await timeout(${args.settleMs});
            const doc = document.documentElement;
            const body = document.body;
            const scrollWidth = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0);
            const clientWidth = doc.clientWidth;
            const scrollHeight = Math.max(doc.scrollHeight, body ? body.scrollHeight : 0, window.innerHeight);
            const brokenImages = imgs.filter((img) => img.naturalWidth === 0).map((img) => img.getAttribute('src') || '<inline>');
            const fontsLoaded = document.fonts ? Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => f.family + ':' + f.weight) : [];
            return {
              title: document.title,
              scrollWidth,
              clientWidth,
              scrollHeight,
              horizontalOverflow: scrollWidth > clientWidth + 2,
              brokenImages,
              fontsLoaded: Array.from(new Set(fontsLoaded)),
            };
          })()`,
        });

        const metrics = evalRes.result?.value || {};
        const captureHeight = Math.min(Math.max(vp.height, Math.ceil(metrics.scrollHeight || vp.height)), args.maxHeight);

        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: vp.width, height: captureHeight, scale: 1 },
        });

        const pngBuf = Buffer.from(shot.data, 'base64');
        const outName = `${stem}-${vp.name}.png`;
        const outPath = path.join(outDir, outName);
        fs.writeFileSync(outPath, pngBuf);
        const pxDims = readPngDimensions(pngBuf);

        renders.push({
          sourceHtml: absHtml,
          outputPng: outPath,
          filename: outName,
          viewport: vp.name,
          logicalWidth: vp.width,
          logicalHeight: captureHeight,
          pixelWidth: pxDims?.width || null,
          pixelHeight: pxDims?.height || null,
          bytes: pngBuf.length,
          title: metrics.title || '',
          fontsLoaded: metrics.fontsLoaded || [],
          horizontalOverflow: Boolean(metrics.horizontalOverflow),
          scrollWidth: metrics.scrollWidth || vp.width,
          clientWidth: metrics.clientWidth || vp.width,
          brokenImages: metrics.brokenImages || [],
          consoleErrors: [...currentConsoleErrors],
          failedNetworkRequests: currentFailedLocalAssets.length,
        });
      }
    }

    const summary = {
      renderedAt: new Date().toISOString(),
      chromeBin,
      scale: args.scale,
      totalPngs: renders.length,
      consoleErrors: renders.reduce((n, r) => n + r.consoleErrors.length, 0),
      brokenImages: renders.reduce((n, r) => n + r.brokenImages.length, 0),
      horizontalOverflow: renders.some((r) => r.horizontalOverflow),
      renders,
    };

    fs.writeFileSync(manifestPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify({
      manifestPath,
      totalPngs: summary.totalPngs,
      consoleErrors: summary.consoleErrors,
      brokenImages: summary.brokenImages,
      horizontalOverflow: summary.horizontalOverflow,
      files: renders.map((r) => ({
        filename: r.filename,
        pixels: `${r.pixelWidth}x${r.pixelHeight}`,
        bytes: r.bytes,
        overflow: r.horizontalOverflow,
        brokenImages: r.brokenImages.length,
        consoleErrors: r.consoleErrors.length,
      })),
    }, null, 2));
  } finally {
    try { await cdp?.send('Browser.close'); } catch {}
    cdp?.close();
    if (chromeProc && chromeProc.exitCode === null) {
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try { chromeProc.kill('SIGKILL'); } catch {}
          resolve();
        }, 3000);
        chromeProc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
        try { chromeProc.kill('SIGTERM'); } catch {
          clearTimeout(timer);
          resolve();
        }
      });
    }
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
