/**
 * Tutorial explicativo con voz en off.
 *
 * 1. lee las duraciones de la narración (scripts/tutorial/tts.ps1)
 * 2. recorre la app ejecutando las acciones de cada segmento
 * 3. captura cuadros mientras suena cada explicación
 * 4. concatena el audio con pausas y lo mezcla con el video
 */
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(os.tmpdir(), 'tutorial-audio');
const FRAMES = path.join(os.tmpdir(), 'tutorial-frames');
const OUT = path.join(ROOT, 'docs', 'video', 'tutorial-doctor.mp4');
const PORT_APP = 5191;
const PORT_CDP = 9341;
const FPS = 5;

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
    '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json',
  };
  const root = path.join(ROOT, 'dist');
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      if (url.startsWith('/api/')) { res.writeHead(404); return res.end('no'); }
      let file = path.join(root, url === '/' ? 'index.html' : url);
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(PORT_APP, () => resolve(srv));
  });
}

const ff = (args) => spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { encoding: 'utf8' });

(async () => {
  const segs = JSON.parse(fs.readFileSync(path.join(AUDIO_DIR, 'duraciones.json'), 'utf8').replace(/^\uFEFF/, ''));
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  const server = await serveStatic();
  const edge = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    `--remote-debugging-port=${PORT_CDP}`,
    `--user-data-dir=${path.join(os.tmpdir(), 'edge-tut-profile')}`,
    '--window-size=1440,900', 'about:blank',
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(300);
    try {
      const list = await getJson(`http://127.0.0.1:${PORT_CDP}/json/list`);
      target = list.find((t) => t.type === 'page');
    } catch { /* esperando */ }
  }
  if (!target) { console.log('sin conexión'); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => { const myId = ++id; pending.set(myId, resolve); ws.send(JSON.stringify({ id: myId, method, params })); });
  await new Promise((r) => (ws.onopen = r));

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT_APP}/` });
  await sleep(4000);

  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return r.result?.result?.value;
  };

  // Cartel explicativo (título + subtítulo)
  await ev(`
    (() => {
      if (document.getElementById('tut-cap')) return;
      const d = document.createElement('div');
      d.id = 'tut-cap';
      d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:linear-gradient(180deg, rgba(7,23,14,.86), rgba(7,23,14,.98));border-top:2px solid #c5a059;padding:12px 22px 14px;font-family:-apple-system,Segoe UI,sans-serif;text-align:center;';
      d.innerHTML = '<div id="tut-t" style="color:#e2c275;font-weight:800;font-size:19px;letter-spacing:.4px;"></div><div id="tut-s" style="color:#cfe0d5;font-size:14px;margin-top:3px;"></div>';
      document.body.appendChild(d);
      window.__cap = (t, s) => {
        document.getElementById('tut-t').textContent = t || '';
        document.getElementById('tut-s').textContent = s || '';
        d.style.display = t ? 'block' : 'none';
      };
    })()
  `);
  const caption = (t, s) => ev(`window.__cap(${JSON.stringify(t)}, ${JSON.stringify(s)})`);

  const click = async (re, wait = 800) => {
    await ev(`(() => { const rx = new RegExp(${JSON.stringify(re)}, 'i');
      const b = [...document.querySelectorAll('button,a')].find(e => rx.test((e.innerText || '').trim()));
      if (b) b.click(); return !!b; })()`);
    await sleep(wait);
  };

  // Captura continua
  let capturando = true;
  let frames = 0;
  const loop = (async () => {
    while (capturando) {
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
      if (shot?.result?.data) {
        frames += 1;
        fs.writeFileSync(path.join(FRAMES, `f${String(frames).padStart(5, '0')}.jpg`), Buffer.from(shot.result.data, 'base64'));
      }
      await sleep(160);
    }
  })();

  const ACCIONES = {
    intro: async () => { await sleep(300); },
    caso: async () => { await click('saltar', 500); await click('abrir paciente', 1800); },
    dialogo: async () => {
      await click('^\\s*di[áa]logo', 600);
      await click('puede caminar', 1000);
      await click('falta de aire', 1000);
      await click('recuerda su nombre', 1000);
    },
    fisico: async () => {
      await click('^\\s*f[ií]sico', 700);
      await click('hemitórax derecho', 1100);
      await click('foco cardíaco', 1100);
    },
    glasgow: async () => {
      await click('^\\s*glasgow', 700);
      await click('estímulo ocular', 1200);
      await click('^\\s*simétricas', 800);
      await click('^\\s*reactivas', 1000);
    },
    estudios: async () => {
      await click('^\\s*estudios', 700);
      await click('clasificación triaje|triaje start', 1100);
    },
    hallazgos: async () => {
      await click('^\\s*hallazgos', 700);
      await click('disnea progresiva|disnea', 1000);
      await click('hipoperfusión|perfusión', 1000);
    },
    dx: async () => {
      await click('^\\s*dx', 700);
      await click('trauma torácico', 1200);
    },
    conducta: async () => {
      await click('^\\s*conducta', 700);
      await click('asegurar la escena', 900);
      await click('activar el seme', 900);
      await click('oxígeno de alto flujo|ox.geno', 900);
    },
    informe: async () => { await click('finalizar encuentro', 2200); },
    docente: async () => {
      await click('volver al menú', 1300);
      await click('^\\s*docente', 1800);
    },
    cierre: async () => { await sleep(500); },
  };

  for (const seg of segs) {
    await caption(seg.titulo, seg.subtitulo);
    const inicio = Date.now();
    const accion = ACCIONES[seg.id];
    if (accion) await accion();
    const objetivo = (seg.dur + 0.9) * 1000;
    const resto = objetivo - (Date.now() - inicio);
    if (resto > 0) await sleep(resto);
    console.log(`✔ ${seg.id} (${seg.dur.toFixed(1)} s)`);
  }

  await caption('', '');
  await sleep(1000);
  capturando = false;
  await loop;
  ws.close();
  edge.kill();
  server.close();

  console.log('cuadros:', frames);

  // Audio: normalizar, concatenar con pausas
  const silencio = path.join(AUDIO_DIR, 'silencio.wav');
  ff(['-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.9', silencio]);

  const lista = [];
  let idx = 0;
  for (const seg of segs) {
    const norm = path.join(AUDIO_DIR, `n${String(++idx).padStart(2, '0')}.wav`);
    ff(['-i', seg.archivo, '-ar', '24000', '-ac', '1', norm]);
    lista.push(`file '${norm.replace(/'/g, "'\\''")}'`);
    if (idx < segs.length) lista.push(`file '${silencio.replace(/'/g, "'\\''")}'`);
  }
  const listFile = path.join(AUDIO_DIR, 'concat.txt');
  fs.writeFileSync(listFile, lista.join('\n'), 'utf8');
  const audioFinal = path.join(AUDIO_DIR, 'narracion.wav');
  const r1 = ff(['-f', 'concat', '-safe', '0', '-i', listFile, '-ar', '24000', '-ac', '1', audioFinal]);
  if (r1.status !== 0) console.log('audio error:', r1.stderr.slice(-300));

  // Video
  const videoMudo = path.join(FRAMES, 'video-mudo.mp4');
  const r2 = ff(['-framerate', String(FPS), '-i', path.join(FRAMES, 'f%05d.jpg'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', videoMudo]);
  if (r2.status !== 0) console.log('video error:', r2.stderr.slice(-300));

  // Mezcla final
  const r3 = ff(['-i', videoMudo, '-i', audioFinal,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k',
    '-shortest', '-movflags', '+faststart', OUT]);
  if (r3.status !== 0) console.log('mux error:', r3.stderr.slice(-300));

  if (fs.existsSync(OUT)) {
    const mb = fs.statSync(OUT).size / 1024 / 1024;
    console.log(`tutorial: ${OUT} (${mb.toFixed(1)} MB)`);
  }
})();
