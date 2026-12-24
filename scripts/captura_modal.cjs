/**
 * Abre la app en Edge headless vía CDP, entra al primer caso, abre la pestaña
 * Físico y guarda una captura. También informa qué caja roja grande hay.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

const PORT = 9333;
const OUT = process.argv[2] || path.join(os.tmpdir(), 'modal.png');
const URL_APP = process.argv[3] || 'http://localhost:5173/';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (url) =>
  new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(d));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });

(async () => {
  const profile = path.join(os.tmpdir(), 'edge-cdp-profile');
  const proc = spawn(
    EDGE,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      '--window-size=1600,900',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(300);
    try {
      const list = await getJson(`http://127.0.0.1:${PORT}/json/list`);
      target = list.find((t) => t.type === 'page');
    } catch {
      /* todavía no */
    }
  }
  if (!target) {
    console.log('no se pudo conectar a Edge');
    proc.kill();
    process.exit(1);
  }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const myId = ++id;
      pending.set(myId, resolve);
      ws.send(JSON.stringify({ id: myId, method, params }));
    });
  await new Promise((r) => (ws.onopen = r));

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1600,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', { url: URL_APP });
  await sleep(5000);

  const ev = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res.result?.result?.value;
  };

  const click = async (regexSource) => {
    const ok = await ev(
      `(() => { const rx = new RegExp(${JSON.stringify(regexSource)}, 'i');
        const b = [...document.querySelectorAll('button,a')].find(e => rx.test(e.innerText || ''));
        if (!b) return false; b.click(); return true; })()`,
    );
    await sleep(1200);
    return ok;
  };

  await click('saltar');
  console.log('abrir paciente:', await click('abrir paciente'));
  await sleep(2500);
  const TAB = process.argv[4] || '^\\s*f[ií]sico';
  console.log('tab:', await click(TAB));

  const tabs = await ev(
    `[...document.querySelectorAll('button')].map(b => (b.innerText||'').trim()).filter(t => /^(di[áa]logo|f[ií]sico|glasgow|estudios|hallazgos|dx|conducta)/i.test(t))`,
  );
  console.log('tabs:', JSON.stringify(tabs));

  await sleep(1500);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(OUT, Buffer.from(shot.result.data, 'base64'));
  console.log('captura:', OUT);

  const rojas = await ev(
    `(() => { const out = [];
      for (const el of document.querySelectorAll('div,section')) {
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        if (r.width > 300 && r.height > 150 && /255, 46, 59/.test(cs.borderTopColor)) {
          out.push({ cls: String(el.className).slice(0,140), w: Math.round(r.width), h: Math.round(r.height),
                     border: cs.borderTopWidth, tag: el.tagName, text: (el.innerText||'').slice(0,50) });
        }
      } return out; })()`,
  );
  console.log('cajas rojas:', JSON.stringify(rojas, null, 1));

  ws.close();
  proc.kill();
})();
