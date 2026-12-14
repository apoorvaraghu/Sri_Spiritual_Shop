// Drive the running dev server in a real browser and capture screenshots.
//
// Edge/Chrome is launched with --remote-debugging-port and driven over the
// DevTools Protocol. A minimal RFC6455 client is inlined so this needs no
// dependencies beyond Node itself.
//
//   node scripts/shoot.js <url> <out.png> [js-to-eval-before-capture]

import { spawn } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import net from 'net';
import http from 'http';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9333;

const [url, out, script = ''] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node scripts/shoot.js <url> <out.png> [script]');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getJSON(path) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port: PORT, path }, (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

// --- tiny websocket client ------------------------------------------------

class WS {
  constructor(wsUrl) {
    const u = new URL(wsUrl);
    this.key = crypto.randomBytes(16).toString('base64');
    this.sock = net.connect(Number(u.port), u.hostname);
    this.buf = Buffer.alloc(0);
    this.handlers = new Map();
    this.nextId = 1;
    this.ready = new Promise((resolve) => {
      this.sock.once('connect', () => {
        this.sock.write(
          `GET ${u.pathname} HTTP/1.1\r\nHost: ${u.host}\r\nUpgrade: websocket\r\n` +
            `Connection: Upgrade\r\nSec-WebSocket-Key: ${this.key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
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
      const len0 = this.buf[1] & 0x7f;
      let offset = 2;
      let len = len0;
      if (len0 === 126) {
        if (this.buf.length < 4) return;
        len = this.buf.readUInt16BE(2);
        offset = 4;
      } else if (len0 === 127) {
        if (this.buf.length < 10) return;
        len = Number(this.buf.readBigUInt64BE(2));
        offset = 10;
      }
      if (this.buf.length < offset + len) return;
      const payload = this.buf.subarray(offset, offset + len).toString();
      this.buf = this.buf.subarray(offset + len);
      try {
        const msg = JSON.parse(payload);
        const h = this.handlers.get(msg.id);
        if (h) {
          this.handlers.delete(msg.id);
          h(msg);
        }
      } catch {
        /* protocol events we do not care about */
      }
    }
  }

  send(method, params = {}) {
    const id = this.nextId++;
    const frame = Buffer.from(JSON.stringify({ id, method, params }));
    const mask = crypto.randomBytes(4);
    const masked = Buffer.alloc(frame.length);
    for (let i = 0; i < frame.length; i++) masked[i] = frame[i] ^ mask[i % 4];

    let header;
    if (frame.length < 126) {
      header = Buffer.from([0x81, 0x80 | frame.length]);
    } else if (frame.length < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x81;
      header[1] = 0xfe;
      header.writeUInt16BE(frame.length, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x81;
      header[1] = 0xff;
      header.writeBigUInt64BE(BigInt(frame.length), 2);
    }
    this.sock.write(Buffer.concat([header, mask, masked]));
    return new Promise((resolve) => this.handlers.set(id, resolve));
  }
}

// --- run ------------------------------------------------------------------

const profile = `${process.env.TEMP}/edge-shoot-${Date.now()}`;
const edge = spawn(EDGE, [
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1280,1400',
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
    /* not up yet */
  }
  await sleep(250);
}
if (!target) {
  console.error('could not reach the browser debug endpoint');
  edge.kill();
  process.exit(1);
}

const ws = new WS(target.webSocketDebuggerUrl);
await ws.ready;

await ws.send('Page.enable');
await ws.send('Runtime.enable');
await ws.send('Page.navigate', { url });
await sleep(3500);

if (script) {
  await ws.send('Runtime.evaluate', { expression: script, awaitPromise: true });
  await sleep(1500);
}

// Nudge the lazy-loading images into view before capturing.
await ws.send('Runtime.evaluate', {
  expression: `(async () => {
    const step = window.innerHeight;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 90));
    }
  })()`,
  awaitPromise: true
});
await sleep(1200);

if (script) {
  await ws.send('Runtime.evaluate', { expression: script, awaitPromise: true });
  await sleep(900);
}

const shot = await ws.send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));

const errs = await ws.send('Runtime.evaluate', {
  expression: 'JSON.stringify(window.__err || [])',
  returnByValue: true
});
console.log(`wrote ${out}`);
console.log(`page errors: ${errs.result?.result?.value ?? '[]'}`);

edge.kill();
try {
  fs.rmSync(profile, { recursive: true, force: true });
} catch {
  // Windows keeps a handle on the profile briefly after kill; harmless.
}
process.exit(0);
