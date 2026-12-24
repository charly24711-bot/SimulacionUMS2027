/**
 * Prueba funcional del panel Físico: entra al caso, abre Físico, hace clic en
 * los 5 focos y comprueba que el contador suba y aparezca el hallazgo.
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

const PORT = 9336;
const OUT = process.argv[2] || path.join(os.tmpdir(), 'fisico-prueba.png');
const W = Number(process.argv[3] || 860);
const H = Number(process.argv[4] || 900);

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
      `--user-data-dir=${path.join(os.tmpdir(), 'edge-fisico-profile')}`,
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
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await sleep(4500);

  const ev = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res.result?.result?.value;
  };
  const click = async (re) => {
    const ok = await ev(
      `(() => { const rx = new RegExp(${JSON.stringify(re)}, 'i');
        const b = [...document.querySelectorAll('button')].find(e => rx.test((e.innerText || '').trim()));
        if (!b) return false; b.click(); return true; })()`,
    );
    await sleep(900);
    return ok;
  };

  await click('saltar');
  await click('abrir paciente');
  await sleep(2000);
  await click('^\\s*f[ií]sico');
  await sleep(800);

  const focos = ['vía aérea', 'hemitórax derecho', 'hemitórax izquierdo', 'foco cardíaco', 'pulso radial'];
  for (const f of focos) {
    const ok = await click(f);
    console.log(`clic "${f}": ${ok ? 'ok' : 'NO'}`);
    await sleep(600);
  }
  await sleep(1200);

  const estado = await ev(
    `(() => {
      const txt = document.body.innerText;
      const m = txt.match(/FOCOS CL[ÍI]NICOS[\\s\\S]{0,40}?(\\d\\/\\d)/);
      const hallazgo = [...document.querySelectorAll('div')].map(d => d.innerText).find(t => t && t.length < 220 && /murmullo|estridor|pulso radial|sin soplos/i.test(t));
      return { contador: m ? m[1] : null, hallazgo: hallazgo ? hallazgo.slice(0, 140) : null };
    })()`,
  );
  console.log('estado:', JSON.stringify(estado));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(OUT, Buffer.from(shot.result.data, 'base64'));
  console.log('captura:', OUT);

  ws.close();
  proc.kill();
})();
