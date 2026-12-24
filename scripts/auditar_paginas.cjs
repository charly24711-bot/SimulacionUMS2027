/**
 * Recorre las pantallas principales de la app y las captura, informando
 * contenedores con overflow vertical (posible contenido recortado).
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

const PORT = 9335;
const OUTDIR = process.argv[2] || os.tmpdir();
const URL_APP = process.argv[3] || 'http://localhost:5173/';
const W = Number(process.argv[4] || 1600);
const H = Number(process.argv[5] || 900);

const PANTALLAS = [
  ['inicio', null],
  ['modulos', '^\\s*m[oó]dulos'],
  ['march', '^\\s*march'],
  ['guardia', '^\\s*guardia'],
  ['foro', '^\\s*foro'],
  ['sala-roja', '^\\s*sala roja'],
  ['docente', '^\\s*docente'],
  ['kiosco-22', '22["”]?\\s*9:16'],
];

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
  const proc = spawn(
    EDGE,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${path.join(os.tmpdir(), 'edge-pages-profile')}`,
      `--window-size=${W},${H}`,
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
      /* esperando */
    }
  }
  if (!target) {
    console.log('sin conexión');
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
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', { url: URL_APP });
  await sleep(4500);

  const ev = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res.result?.result?.value;
  };

  const click = async (re) => {
    const ok = await ev(
      `(() => { const rx = new RegExp(${JSON.stringify(re)}, 'i');
        const b = [...document.querySelectorAll('button,a')].find(e => rx.test((e.innerText || '').trim()));
        if (!b) return false; b.click(); return true; })()`,
    );
    await sleep(1400);
    return ok;
  };

  await click('saltar');

  for (const [nombre, re] of PANTALLAS) {
    if (re) {
      const ok = await click(re);
      if (!ok) {
        console.log(`${nombre.padEnd(10)} NO ENCONTRADA`);
        continue;
      }
    }
    await sleep(1200);
    const recortes = await ev(
      `(() => { const out = [];
        for (const el of document.querySelectorAll('div,section,main')) {
          const cs = getComputedStyle(el);
          const oculto = cs.overflowY === 'auto' || cs.overflowY === 'scroll' || cs.overflow === 'hidden';
          const diff = el.scrollHeight - el.clientHeight;
          if (oculto && diff > 12 && el.clientHeight > 80 && el.clientWidth > 200) {
            out.push(String(el.className).slice(0, 80) + ' | ' + el.clientHeight + '/' + el.scrollHeight);
          }
        }
        return out.slice(0, 5); })()`,
    );
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const file = path.join(OUTDIR, `pag-${nombre}.png`);
    fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
    console.log(`${nombre.padEnd(10)} -> ${file}`);
    for (const r of recortes || []) console.log(`   recorte: ${r}`);
  }

  ws.close();
  proc.kill();
})();
