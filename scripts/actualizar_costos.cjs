/**
 * Genera el tablero interno de costos y desarrollo.
 *
 * 1. Lee los logs de sesión de DSH (zstd multi-frame), suma el uso de tokens
 *    y calcula el costo con las tarifas configuradas.
 * 2. Calcula las horas por sesión (primera a última marca de tiempo).
 * 3. Cruza con los bloques del proyecto (costos/proyecto.json).
 * 4. Escribe costos/index.html (autocontenido) y costos/datos.json.
 *
 * Uso:  node scripts/actualizar_costos.cjs
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');

const ROOT = path.resolve(__dirname, '..');
const SESSIONS_ROOT = path.join(os.homedir(), '.dsh', 'sessions');
const PROYECTO = path.join(ROOT, 'costos', 'proyecto.json');
const OUT_DIR = path.join(ROOT, 'costos');
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function decompressAll(file) {
  const buf = fs.readFileSync(file);
  const offsets = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) {
    offsets.push(i);
    i += 4;
  }
  const parts = [];
  for (let k = 0; k < offsets.length; k++) {
    const start = offsets[k];
    const end = k + 1 < offsets.length ? offsets[k + 1] : buf.length;
    try {
      parts.push(zlib.zstdDecompressSync(buf.subarray(start, end)));
    } catch {
      /* frame corrupto */
    }
  }
  return Buffer.concat(parts).toString('utf8');
}

function sumUsage(text) {
  const acc = { calls: 0, input: 0, output: 0, cacheRead: 0, total: 0 };
  let first = null;
  let last = null;
  const marcas = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    const marca = o.createdAt || o.time || o.ts || o.at;
    if (marca) {
      const t = new Date(marca).getTime();
      if (!Number.isNaN(t)) {
        if (first === null || t < first) first = t;
        if (last === null || t > last) last = t;
        marcas.push(t);
      }
    }
    const stack = [o];
    while (stack.length) {
      const cur = stack.pop();
      if (!cur || typeof cur !== 'object') continue;
      if (cur.usage && typeof cur.usage === 'object') {
        const u = cur.usage;
        acc.calls += 1;
        acc.input += Number(u.inputTokens) || 0;
        acc.output += Number(u.outputTokens) || 0;
        acc.cacheRead += Number(u.cacheReadTokens) || 0;
        acc.total += Number(u.totalTokens) || 0;
      }
      for (const k of Object.keys(cur)) {
        const v = cur[k];
        if (v && typeof v === 'object') stack.push(v);
      }
    }
  }
  // Horas activas: suma de intervalos menores a 30 minutos (excluye pausas).
  marcas.sort((a, b) => a - b);
  let activo = 0;
  for (let i = 1; i < marcas.length; i++) {
    const d = marcas[i] - marcas[i - 1];
    if (d > 0 && d <= 30 * 60 * 1000) activo += d;
  }
  return { ...acc, first, last, horasActivas: activo / 3600000 };
}

function niceLabel(workspaceDir) {
  return workspaceDir
    .replace(/^-+|-+$/g, '')
    .replace(/~0020/g, ' ')
    .replace(/--/g, ' / ')
    .replace(/^C-/, 'C:\\')
    .replace(/-/g, ' ')
    .trim();
}

const cfg = JSON.parse(fs.readFileSync(PROYECTO, 'utf8'));
const tarifas = cfg.tarifas;

const sesiones = [];
if (fs.existsSync(SESSIONS_ROOT)) {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'session.v4.jsonl.zstd') {
        const stat = fs.statSync(full);
        if (stat.size < 1024) continue;
        try {
          const info = sumUsage(decompressAll(full));
          if (!info.calls) continue;
          const horas = Math.min(info.horasActivas || 0, 16);
          sesiones.push({
            archivo: full,
            espacio: niceLabel(path.basename(path.dirname(path.dirname(full)))),
            fecha: new Date(info.first || stat.mtimeMs).toISOString().slice(0, 10),
            horas: Math.round(horas * 10) / 10,
            ...info,
          });
        } catch (e) {
          console.warn('No se pudo leer', full, e.message);
        }
      }
    }
  };
  walk(SESSIONS_ROOT);
}

sesiones.sort((a, b) => (a.first || 0) - (b.first || 0));

const costo = (s) =>
  (s.cacheRead / 1e6) * tarifas.cacheRead +
  (s.input / 1e6) * tarifas.input +
  (s.output / 1e6) * tarifas.output;

let totalCosto = 0;
let totalHoras = 0;
let totalCalls = 0;
let totalTokens = 0;
for (const s of sesiones) {
  s.costo = costo(s);
  totalCosto += s.costo;
  totalHoras += s.horas;
  totalCalls += s.calls;
  totalTokens += s.total;
}

const bloques = cfg.bloques;
const horasHechas = bloques.filter((b) => b.estado === 'hecho').reduce((a, b) => a + (b.horas || 0), 0);
const horasPend = bloques.filter((b) => b.estado !== 'hecho').reduce((a, b) => a + (b.horas || 0), 0);
const costoHora = totalHoras > 0 ? totalCosto / totalHoras : 0;
const proyeccion = horasPend * costoHora;

const datos = {
  generado: new Date().toISOString(),
  proyecto: cfg.proyecto,
  sesiones,
  totales: {
    costo: totalCosto,
    horas: totalHoras,
    llamadas: totalCalls,
    tokens: totalTokens,
    costoHora,
    horasHechas,
    horasPend,
    proyeccion,
    totalConProyeccion: totalCosto + proyeccion,
    pyg: (totalCosto + proyeccion) * cfg.cambioPyg,
  },
  bloques,
  tarifas,
};

const usd = (n) => 'US$ ' + n.toLocaleString('es-PY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (n) => n.toLocaleString('es-PY');
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

const barras = bloques
  .map((b) => {
    const h = b.horas || 0;
    const costoB = h * costoHora;
    const max = Math.max(...bloques.map((x) => x.horas || 0), 1);
    const ancho = Math.round((h / max) * 100);
    const color = b.estado === 'hecho' ? '#1b5e38' : '#c5a059';
    return `<tr>
      <td>${b.nombre}</td>
      <td class="num">${b.estado === 'hecho' ? '✔' : '—'}</td>
      <td class="num">${h} h</td>
      <td class="num">${usd(costoB)}</td>
      <td><div class="bar"><span style="width:${ancho}%;background:${color}"></span></div></td>
    </tr>`;
  })
  .join('\n');

const filasSes = sesiones
  .map(
    (s) => `<tr>
      <td>${s.fecha}</td>
      <td>${s.espacio}</td>
      <td class="num">${s.horas} h</td>
      <td class="num">${num(s.calls)}</td>
      <td class="num">${num(Math.round(s.cacheRead / 1000))} k</td>
      <td class="num">${usd(s.costo)}</td>
    </tr>`,
  )
  .join('\n');

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${cfg.proyecto} — Costos</title>
<style>
  :root { --verde:#0d2e1c; --verde2:#1b5e38; --dorado:#c5a059; --bg:#0b1712; --panel:#12241b; --texto:#e8efe9; --gris:#9db0a4; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: 'Segoe UI', system-ui, sans-serif; background:var(--bg); color:var(--texto); }
  header { padding:28px 32px 18px; border-bottom:1px solid #1f3a2b; }
  h1 { margin:0; font-size:22px; letter-spacing:.5px; }
  .sub { color:var(--gris); font-size:13px; margin-top:6px; }
  main { padding:24px 32px 60px; max-width:1200px; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px; margin-bottom:26px; }
  .kpi { background:var(--panel); border:1px solid #1f3a2b; padding:16px; }
  .kpi .l { font-size:11px; text-transform:uppercase; letter-spacing:.12em; color:var(--gris); }
  .kpi .v { font-size:26px; font-weight:700; margin-top:6px; }
  .kpi .v.dorado { color:var(--dorado); }
  .kpi .v.verde { color:#7fd6a4; }
  h2 { font-size:14px; text-transform:uppercase; letter-spacing:.14em; color:var(--dorado); margin:28px 0 12px; }
  table { width:100%; border-collapse:collapse; background:var(--panel); border:1px solid #1f3a2b; }
  th, td { padding:9px 12px; text-align:left; border-bottom:1px solid #1c3326; font-size:13px; }
  th { background:#16301f; color:#cfe0d5; font-size:11px; text-transform:uppercase; letter-spacing:.08em; }
  td.num { text-align:right; font-variant-numeric:tabular-nums; }
  .bar { background:#0a1a12; height:8px; width:100%; }
  .bar span { display:block; height:8px; }
  footer { color:var(--gris); font-size:11.5px; margin-top:30px; line-height:1.6; }
  .nota { background:#12241b; border-left:3px solid var(--dorado); padding:12px 14px; font-size:12.5px; color:#cfe0d5; margin-top:18px; }
</style>
</head>
<body>
<header>
  <h1>${cfg.proyecto}</h1>
  <div class="sub">${cfg.subtitulo} · Corte: ${new Date(datos.generado).toLocaleString('es-PY')}</div>
</header>
<main>
  <div class="kpis">
    <div class="kpi"><div class="l">Costo IA acumulado</div><div class="v dorado">${usd(totalCosto)}</div></div>
    <div class="kpi"><div class="l">Horas registradas</div><div class="v">${totalHoras.toFixed(1)} h</div></div>
    <div class="kpi"><div class="l">Costo por hora</div><div class="v">${usd(costoHora)}</div></div>
    <div class="kpi"><div class="l">Llamadas al modelo</div><div class="v">${num(totalCalls)}</div></div>
    <div class="kpi"><div class="l">Proyección restante</div><div class="v">${usd(proyeccion)}</div></div>
    <div class="kpi"><div class="l">Total proyecto (est.)</div><div class="v verde">${usd(totalCosto + proyeccion)}</div></div>
  </div>

  <h2>Sesiones registradas</h2>
  <table>
    <tr><th>Fecha</th><th>Espacio de trabajo</th><th>Horas</th><th>Llamadas</th><th>Caché</th><th>Costo</th></tr>
    ${filasSes || '<tr><td colspan="6">Sin sesiones registradas todavía.</td></tr>'}
  </table>

  <h2>Bloques del proyecto</h2>
  <table>
    <tr><th>Bloque</th><th>Estado</th><th>Horas</th><th>Costo IA</th><th>Avance</th></tr>
    ${barras}
  </table>

  <div class="nota">
    <strong>Progreso:</strong> ${pct(horasHechas, horasHechas + horasPend)} % de las horas estimadas
    (${horasHechas} h hechas · ${horasPend} h pendientes).
    Costo proyectado si se mantiene la tarifa actual: <strong>${usd(totalCosto + proyeccion)}</strong>
    (≈ Gs. ${num(Math.round((totalCosto + proyeccion) * cfg.cambioPyg))}).
  </div>

  <footer>
    Fuente de tokens: logs locales de DSH (<code>~/.dsh/sessions</code>), suma del <code>usage</code> por llamada.
    Tarifas: ${tarifas.nota}. Horas calculadas desde la primera hasta la última marca de tiempo de cada sesión;
    las horas de los bloques son estimaciones de trabajo, no tiempo de reloj.<br>
    Este tablero se regenera con <code>node scripts/actualizar_costos.cjs</code>. Archivo de datos: <code>costos/datos.json</code>.
  </footer>
</main>
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'datos.json'), JSON.stringify(datos, null, 2), 'utf8');

console.log('Tablero:', path.join(OUT_DIR, 'index.html'));
console.log(`Sesiones: ${sesiones.length} | Horas: ${totalHoras.toFixed(1)} | Costo: ${usd(totalCosto)} | Proyección: ${usd(proyeccion)}`);
