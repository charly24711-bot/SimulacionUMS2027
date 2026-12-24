/**
 * Graba un video de demostración del simulador:
 *  - sirve dist/ (build con modo demo) en un puerto local
 *  - abre Edge headless, inyecta un cartel de instrucciones
 *  - captura ~5 cuadros por segundo mientras recorre el caso
 *  - codifica el MP4 con ffmpeg
 */
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PORT_APP = 5190;
const PORT_CDP = 9340;
const FRAMES = path.join(os.tmpdir(), 'demo-frames');
const OUT = path.join(ROOT, 'docs', 'video', 'demo-doctor.mp4');

const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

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

function serveStatic() {
  const types = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.mp4': 'video/mp4',
    '.mp3': 'audio/mpeg',
    '.json': 'application/json',
  };
  const root = path.join(ROOT, 'dist');
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      if (url.startsWith('/api/')) {
        res.writeHead(404);
        return res.end('not found');
      }
      let file = path.join(root, url === '/' ? 'index.html' : url);
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(PORT_APP, () => resolve(srv));
  });
}

(async () => {
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  const server = await serveStatic();

  const edge = spawn(
    EDGE,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--mute-audio',
      `--remote-debugging-port=${PORT_CDP}`,
      `--user-data-dir=${path.join(os.tmpdir(), 'edge-rec-profile')}`,
      '--window-size=1280,800',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(300);
    try {
      const list = await getJson(`http://127.0.0.1:${PORT_CDP}/json/list`);
      target = list.find((t) => t.type === 'page');
    } catch {
      /* esperando */
    }
  }
  if (!target) {
    console.log('sin conexión a Edge');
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT_APP}/` });
  await sleep(4000);

  const ev = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return res.result?.result?.value;
  };

  await ev(`
    (() => {
      if (document.getElementById('demo-cap')) return;
      const d = document.createElement('div');
      d.id = 'demo-cap';
      d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:rgba(7,23,14,.94);border-top:2px solid #c5a059;color:#f3f7f4;font:600 17px/1.35 -apple-system,Segoe UI,sans-serif;padding:10px 18px;text-align:center;letter-spacing:.2px;';
      d.textContent = '';
      document.body.appendChild(d);
      window.__cap = (t) => { d.textContent = t; };
    })()
  `);

  const caption = (texto) => ev(`window.__cap(${JSON.stringify(texto)})`);

  const click = async (regexSource, espera = 900) => {
    const ok = await ev(
      `(() => { const rx = new RegExp(${JSON.stringify(regexSource)}, 'i');
        const b = [...document.querySelectorAll('button,a')].find(e => rx.test((e.innerText || '').trim()));
        if (!b) return false; b.click(); return true; })()`,
    );
    await sleep(espera);
    return ok;
  };

  let capturando = true;
  let n = 0;
  const loop = (async () => {
    while (capturando) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
      if (shot?.result?.data) {
        n += 1;
        fs.writeFileSync(
          path.join(FRAMES, `f${String(n).padStart(5, '0')}.jpg`),
          Buffer.from(shot.result.data, 'base64'),
        );
      }
      await sleep(170);
    }
  })();

  const paso = async (texto, ms) => {
    await caption(texto);
    await sleep(ms);
  };

  await paso('1 · El paciente espera: entrá desde INICIO → ABRIR PACIENTE', 2200);
  await click('saltar', 600);
  await click('abrir paciente', 2600);

  await paso('2 · Leé la escena y elegí preguntas del guion (las claves suman)', 2000);
  await click('puede caminar', 1100);
  await click('falta de aire', 1100);
  await click('recuerda su nombre', 1100);
  await click('dónde le duele|d.nde le duele', 1100);

  await click('^\\s*f[ií]sico', 900);
  await paso('3 · Físico: tocá cada foco para auscultar al paciente', 1800);
  await click('hemitórax derecho', 1100);
  await click('hemitórax izquierdo', 1100);
  await click('foco cardíaco', 1200);

  await click('^\\s*glasgow', 900);
  await paso('4 · Glasgow: ejecutá las maniobras y decidí las pupilas', 1800);
  await click('estímulo ocular', 1400);
  await click('^\\s*simétricas', 900);
  await click('^\\s*reactivas', 1300);

  await click('^\\s*estudios', 900);
  await paso('5 · Estudios: pedí los que correspondan', 1600);
  await click('clasificación triaje|triaje start', 1300);

  await click('^\\s*hallazgos', 900);
  await paso('6 · Hallazgos: marcá lo que reconociste en el paciente', 1600);
  await click('disnea progresiva|disnea', 1100);
  await click('hipoperfusión|perfusión', 1200);

  await click('^\\s*dx', 900);
  await paso('7 · Dx: elegí el diagnóstico más probable', 1600);
  await click('trauma torácico', 1400);

  await click('^\\s*conducta', 900);
  await paso('8 · Conducta: qué harías con este paciente (paso a paso)', 1600);
  await click('asegurar la escena', 1100);
  await click('activar el seme', 1100);
  await click('oxígeno de alto flujo|ox.geno', 1300);

  await paso('9 · Finalizá: el sistema devuelve el informe del reconocimiento', 1600);
  await click('finalizar encuentro', 2800);

  await click('volver al menú', 1600);
  await click('^\\s*docente', 2200);
  await paso('10 · DOCENTE: así lo ve el profesor (datos de demostración)', 3200);

  await caption('');
  await sleep(1200);
  capturando = false;
  await loop;

  ws.close();
  edge.kill();
  server.close();

  console.log('cuadros capturados:', n);

  const fps = 5;
  const res = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-framerate', String(fps),
      '-i', path.join(FRAMES, 'f%05d.jpg'),
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '24',
      '-movflags', '+faststart',
      OUT,
    ],
    { encoding: 'utf8' },
  );
  if (res.status === 0) {
    const mb = fs.statSync(OUT).size / 1024 / 1024;
    console.log(`video: ${OUT}`);
    console.log(`tamaño: ${mb.toFixed(1)} MB · duración aprox: ${(n / fps).toFixed(0)} s`);
  } else {
    console.log('ffmpeg error:', res.stderr.slice(-400));
  }
})();
