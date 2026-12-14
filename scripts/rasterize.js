// Bake the generated SVGs to PNG.
//
// The stone textures are built from layered feTurbulence filters, which are
// expensive to rasterize. With 60 product cards on the products page that is
// real jank, and filter output varies subtly between engines. Baking once at
// build time gives every visitor identical pixels at zero runtime cost, in the
// same format as the existing bracelet photography.
//
//   node scripts/rasterize.js
//
// Re-run after scripts/generate_forms.py. Self-contained: it serves the SVG
// sources itself, so the dev server does not need to be running. The SVGs in
// scripts/forms/ are the editable originals; the PNGs it writes into
// public/images/crystals/<form>/ are what the site actually loads.

import { spawn } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9344;
const ASSET_PORT = 9345;
const ORIGIN = `http://127.0.0.1:${ASSET_PORT}`;
const SRC_ROOT = path.join('scripts', 'forms');
const OUT_ROOT = path.join('public', 'images', 'crystals');
const FORMS = ['tumbles', 'wands', 'spheres', 'pendants'];
// Cards render these around 280-400 CSS px; 700 covers that at 2x DPR without
// shipping four times the bytes a 900px raster would cost.
const SIZE = 700;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getJSON(p) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port: PORT, path: p }, (res) => {
        let b = '';
        res.on('data', (d) => (b += d));
        res.on('end', () => {
          try {
            resolve(JSON.parse(b));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

class WS {
  constructor(url) {
    const u = new URL(url);
    this.sock = net.connect(Number(u.port), u.hostname);
    this.buf = Buffer.alloc(0);
    this.handlers = new Map();
    this.nextId = 1;
    this.ready = new Promise((resolve) => {
      this.sock.once('connect', () => {
        this.sock.write(
          `GET ${u.pathname} HTTP/1.1\r\nHost: ${u.host}\r\nUpgrade: websocket\r\n` +
            `Connection: Upgrade\r\nSec-WebSocket-Key: ${crypto
              .randomBytes(16)
              .toString('base64')}\r\nSec-WebSocket-Version: 13\r\n\r\n`
        );
      });
      this.sock.on('data', (chunk) => {
        this.buf = Buffer.concat([this.buf, chunk]);
        if (!this.handshook) {
          const end = this.buf.indexOf('\r\n\r\n');
          if (end === -1) return;
          this.buf = this.buf.subarray(end + 4);
          this.handshook = true;
          resolve();
        }
        this.drain();
      });
    });
  }

  drain() {
    for (;;) {
      if (this.buf.length < 2) return;
      const l0 = this.buf[1] & 0x7f;
      let off = 2;
      let len = l0;
      if (l0 === 126) {
        if (this.buf.length < 4) return;
        len = this.buf.readUInt16BE(2);
        off = 4;
      } else if (l0 === 127) {
        if (this.buf.length < 10) return;
        len = Number(this.buf.readBigUInt64BE(2));
        off = 10;
      }
      if (this.buf.length < off + len) return;
      const payload = this.buf.subarray(off, off + len).toString();
      this.buf = this.buf.subarray(off + len);
      try {
        const msg = JSON.parse(payload);
        const h = this.handlers.get(msg.id);
        if (h) {
          this.handlers.delete(msg.id);
          h(msg);
        }
      } catch {
        /* events */
      }
    }
  }

  send(method, params = {}) {
    const id = this.nextId++;
    const body = Buffer.from(JSON.stringify({ id, method, params }));
    const mask = crypto.randomBytes(4);
    const masked = Buffer.alloc(body.length);
    for (let i = 0; i < body.length; i++) masked[i] = body[i] ^ mask[i % 4];
    let head;
    if (body.length < 126) head = Buffer.from([0x81, 0x80 | body.length]);
    else if (body.length < 65536) {
      head = Buffer.alloc(4);
      head[0] = 0x81;
      head[1] = 0xfe;
      head.writeUInt16BE(body.length, 2);
    } else {
      head = Buffer.alloc(10);
      head[0] = 0x81;
      head[1] = 0xff;
      head.writeBigUInt64BE(BigInt(body.length), 2);
    }
    this.sock.write(Buffer.concat([head, mask, masked]));
    return new Promise((res) => this.handlers.set(id, res));
  }
}

// Minimal static server for the SVG sources and the host page. Keeping this
// in-process means rasterizing does not depend on `npm run dev` being up.
const assets = http.createServer((req, res) => {
  const url = new URL(req.url, ORIGIN);
  if (url.pathname === '/host.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<style>html,body{margin:0;padding:0;overflow:hidden;background:#fff}
img{display:block;width:${SIZE}px;height:${SIZE}px}</style>
<img id="t">
<script>
  const img = document.getElementById('t');
  window.__ready = false;
  img.onload = () => { window.__ready = true; };
  img.onerror = () => { window.__ready = 'error'; };
  img.src = new URLSearchParams(location.search).get('src');
</script>`);
    return;
  }
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.join(SRC_ROOT, rel);
  // Keep the server pinned inside the source directory.
  if (!path.resolve(file).startsWith(path.resolve(SRC_ROOT))) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(file, (err, buf) => {
    if (err) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    res.end(buf);
  });
});
await new Promise((r) => assets.listen(ASSET_PORT, '127.0.0.1', r));

const profile = `${process.env.TEMP}/edge-raster-${Date.now()}`;
const edge = spawn(EDGE, [
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  `--window-size=${SIZE},${SIZE}`,
  'about:blank'
]);
edge.stderr.on('data', () => {});

let target;
for (let i = 0; i < 40; i++) {
  try {
    const list = await getJSON('/json/list');
    target = list.find((t) => t.type === 'page');
    if (target) break;
  } catch {
    /* starting */
  }
  await sleep(250);
}
if (!target) {
  console.error('browser did not come up');
  edge.kill();
  process.exit(1);
}

const ws = new WS(target.webSocketDebuggerUrl);
await ws.ready;
await ws.send('Page.enable');
await ws.send('Runtime.enable');
// --window-size includes chrome, so the usable viewport comes up short and
// crops the bottom of the frame. Pin the exact metrics instead.
await ws.send('Emulation.setDeviceMetricsOverride', {
  width: SIZE,
  height: SIZE,
  deviceScaleFactor: 1,
  mobile: false
});

let done = 0;
let failed = 0;
for (const form of FORMS) {
  const srcDir = path.join(SRC_ROOT, form);
  const outDir = path.join(OUT_ROOT, form);
  fs.mkdirSync(outDir, { recursive: true });
  for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith('.svg'))) {
    const name = file.replace(/\.svg$/, '');
    // The host page must share an origin with the SVG: a data: URL has an
    // opaque origin and cannot load it, silently yielding a blank raster.
    const src = `/${form}/${encodeURIComponent(name)}.svg`;
    await ws.send('Page.navigate', {
      url: `${ORIGIN}/host.html?src=${encodeURIComponent(src)}`
    });

    // Wait on the actual load event rather than a fixed sleep, then give the
    // turbulence filters a beat to finish rasterizing.
    let state = false;
    for (let i = 0; i < 60; i++) {
      await sleep(120);
      const r = await ws.send('Runtime.evaluate', {
        expression: 'window.__ready',
        returnByValue: true
      });
      state = r.result?.result?.value;
      if (state === true || state === 'error') break;
    }
    if (state !== true) {
      console.error(`FAILED to load ${form}/${name} (${state})`);
      failed++;
      continue;
    }
    await sleep(260);

    const shot = await ws.send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: SIZE, height: SIZE, scale: 1 }
    });
    const data = shot.result?.data;
    if (!data) {
      console.error(`FAILED to capture ${form}/${name}`);
      failed++;
      continue;
    }
    fs.writeFileSync(path.join(outDir, `${name}.png`), Buffer.from(data, 'base64'));
    done++;
  }
  console.log(`${form.padEnd(10)} rasterized`);
}

assets.close();
console.log(`\n${done} PNGs written at ${SIZE}x${SIZE}, ${failed} failed`);
edge.kill();
try {
  fs.rmSync(profile, { recursive: true, force: true });
} catch {
  // Windows holds the profile briefly after kill; harmless.
}
process.exit(0);
