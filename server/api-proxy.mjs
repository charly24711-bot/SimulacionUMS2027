import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addTeacherFeedback, getLiveSnapshot, recordLiveEvent } from './liveStore.mjs';
import { getStudentFsrsDeck, normalizeCedula, saveStudentFsrsDeck } from './fsrsStore.mjs';
import {
  createTeacherSession,
  extractTeacherToken,
  isUsingDefaultTeacherPin,
  isValidTeacherToken,
  revokeTeacherToken,
  verifyTeacherPin,
} from './teacherAuth.mjs';
import { stampRecord, traceSummary } from './study.mjs';
import { buildCsv, dictionaryFor, RECOGNITION_COLUMNS, SESSION_COLUMNS } from './export.mjs';

const liveClients = new Set();

function broadcastLiveSnapshot(snapshot) {
  const payload = `data: ${JSON.stringify(snapshot)}\n\n`;
  for (const res of liveClients) {
    try {
      res.write(payload);
    } catch {
      liveClients.delete(res);
    }
  }
}

setInterval(() => {
  for (const res of liveClients) {
    try {
      res.write(': keepalive\n\n');
    } catch {
      liveClients.delete(res);
    }
  }
}, 20000).unref();

// La carga de .env.local ocurre en server/env.mjs, importado por study.mjs
// antes de que este módulo evalúe sus constantes.

const PORT = Number(process.env.API_PROXY_PORT || 5174);
const API_KEY = process.env.GEMINI_API_KEY;
const API_ENABLED = String(process.env.AI_ENABLED || 'false').toLowerCase() === 'true';
const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'upms_db.json');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Modo sala / box: sirve el frontend compilado (dist/) desde este mismo proceso,
 * con fallback a index.html y soporte de Range para video/audio.
 */
function serveFrontend(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    return sendJson(res, 503, {
      error: 'Frontend no compilado. Ejecutá "npm run build" antes de iniciar el modo sala.',
    });
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return sendJson(res, 400, { error: 'Ruta inválida' });
  }

  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  let filePath = path.resolve(DIST_DIR, relative);
  if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + path.sep)) {
    return sendJson(res, 403, { error: 'Acceso denegado' });
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA: toda ruta desconocida devuelve la aplicación.
    filePath = path.join(DIST_DIR, 'index.html');
    if (!fs.existsSync(filePath)) {
      return sendJson(res, 404, { error: 'index.html no encontrado en dist/' });
    }
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
  const cacheControl = isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache';

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader));
    if (match && (match[1] !== '' || match[2] !== '')) {
      let start = match[1] === '' ? stat.size - Number(match[2]) : Number(match[1]);
      let end = match[2] === '' ? stat.size - 1 : Number(match[2]);
      start = Math.max(0, start);
      end = Math.min(end, stat.size - 1);
      if (Number.isNaN(start) || Number.isNaN(end) || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        return res.end();
      }
      res.writeHead(206, {
        'Content-Type': mime,
        'Content-Length': String(end - start + 1),
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': cacheControl,
      });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }
  }

  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': String(stat.size),
    'Accept-Ranges': 'bytes',
    'Cache-Control': cacheControl,
  });
  if (req.method === 'HEAD') return res.end();
  return fs.createReadStream(filePath).pipe(res);
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = {
      sessions: [],
      recognition: [],
      forumPosts: [
        {
          id: 'fp-seed-1',
          unitNumber: 1,
          authorName: 'Coordinación MED303 · UPMS',
          role: 'docente',
          title: 'Consigna Unidad 01: ¿Por qué FR > 30 rpm define código ROJO en START?',
          body: 'Compartan su análisis sobre el caso de Mateo Benítez: qué hallazgos al estetoscopio y en perfusión confirman la prioridad inmediata antes de trasladar.',
          createdAtIso: new Date().toISOString(),
          replies: [],
        },
      ],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  try {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    if (!Array.isArray(db.sessions)) db.sessions = [];
    if (!Array.isArray(db.recognition)) db.recognition = [];
    if (!Array.isArray(db.forumPosts)) db.forumPosts = [];
    return db;
  } catch {
    return { sessions: [], recognition: [], forumPosts: [] };
  }
}

function writeDb(db) {
  ensureDb();
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_PATH);
}

function computeCohortAnalytics(sessions) {
  const total = sessions.length;
  if (total === 0) {
    return {
      total: 0,
      avgScore: 0,
      passRate: 0,
      avgDurationSec: 0,
      gradeDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      topOmissions: [],
      belowThreshold: [],
    };
  }

  let scoreSum = 0;
  let durSum = 0;
  let passed = 0;
  const grades = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const omissionMap = new Map();
  const belowThreshold = [];

  for (const s of sessions) {
    scoreSum += Number(s.overallScore || 0);
    durSum += Number(s.durationSec || 0);
    if (s.passed) passed += 1;
    const g = s.upmsGrade?.numeric;
    if (g >= 1 && g <= 5) grades[g] += 1;
    if (!s.passed) {
      belowThreshold.push({
        actaCode: s.actaCode,
        studentName: s.studentName,
        scenarioTitle: s.scenarioTitle,
        overallScore: s.overallScore,
        generatedAtIso: s.generatedAtIso,
      });
    }
    for (const m of s.criticalActionsMissed || []) {
      const label = m.label || String(m);
      omissionMap.set(label, (omissionMap.get(label) || 0) + 1);
    }
  }

  const topOmissions = Array.from(omissionMap.entries())
    .map(([item, count]) => ({
      item,
      count,
      pct: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    total,
    avgScore: Math.round(scoreSum / total),
    passRate: Math.round((passed / total) * 100),
    avgDurationSec: Math.round(durSum / total),
    gradeDistribution: grades,
    topOmissions,
    belowThreshold,
  };
}

function pcmToWav(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function requireTeacherAuth(req, reqUrl, res) {
  const token = extractTeacherToken(req, reqUrl);
  if (!isValidTeacherToken(token)) {
    sendJson(res, 401, { error: 'Acceso restringido a docentes. Ingrese el PIN docente.' });
    return false;
  }
  return true;
}

async function handleChat(body, res) {
  if (!API_ENABLED) {
    return sendJson(res, 503, {
      error: 'IA deshabilitada: esta sala funciona con banco curado (AI_ENABLED=false).',
      aiEnabled: false,
    });
  }
  if (!API_KEY) {
    return sendJson(res, 500, { error: 'GEMINI_API_KEY not configured on server' });
  }

  const { scene, question, history = [] } = body;
  const historyText = history
    .slice(-6)
    .map((h) => `${h.speaker === 'doctor' ? 'Estudiante' : 'Paciente'}: ${h.text}`)
    .join('\n');

  const systemPrompt = `Eres un paciente humano REAL en una sala de emergencias de un hospital universitario en Ciudad del Este, Paraguay.
NUNCA hables como un libro de medicina ni uses términos técnicos (no digas "disnea progresiva", di "me falta el aire").
Responde en español latinoamericano natural, breve (1 a 2 oraciones), con urgencia realista acorde a tus signos vitales.

DATOS DE TU PERSONAJE CLÍNICO:
- Nombre: ${scene.patientName} (${scene.age} años, sexo ${scene.sex})
- Contexto: ${scene.settingLabel}
- Motivo principal: ${scene.chiefComplaint}
- Zona afectada: ${scene.focalLabel}
- Signos vitales actuales: FC ${scene.heartRate}, PA ${scene.bpText}, SpO2 ${scene.spo2}%, FR ${scene.respiratoryRate} rpm
- Claves del caso que debes respetar si te preguntan:
${(scene.questions || []).map((q) => `  * ID=${q.id} | Pregunta tipo: "${q.label}" -> Respuesta base: "${q.patientReply}" | Perla docente: "${q.clinicalClue}"`).join('\n')}

Devuelve EXCLUSIVAMENTE un JSON válido con esta estructura exacta (sin markdown):
{
  "replyText": "tu respuesta natural en primera persona como paciente (máx 28 palabras)",
  "clinicalClue": "breve pista pedagógica de 1 frase para el estudiante de Medicina",
  "matchedQuestionId": "ID de la clave si corresponde o null"
}`;

  const payload = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Historial reciente:\n${historyText}\n\nPregunta actual del estudiante/médico: "${question}"`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.55,
    },
  };

  const chatModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  let apiResp = null;
  let usedModel = chatModels[0];
  let lastErrText = '';

  for (const model of chatModels) {
    usedModel = model;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(API_KEY)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (resp.ok) {
      apiResp = resp;
      break;
    }
    lastErrText = await resp.text();
    if (resp.status !== 503 && resp.status !== 429) {
      return sendJson(res, resp.status, { error: 'Gemini chat error', model, detail: lastErrText.slice(0, 260) });
    }
  }

  if (!apiResp) {
    return sendJson(res, 503, { error: 'All Gemini chat models busy', detail: lastErrText.slice(0, 260) });
  }

  const json = await apiResp.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = {
      replyText: rawText.trim() || 'Doctor, me siento muy agitado y me duele el pecho al respirar.',
      clinicalClue: 'Continue la anamnesis dirigida y evalúe los signos de alarma.',
      matchedQuestionId: null,
    };
  }

  return sendJson(res, 200, {
    replyText: parsed.replyText,
    clinicalClue: parsed.clinicalClue || '',
    matchedQuestionId: parsed.matchedQuestionId || undefined,
    provider: usedModel,
  });
}

async function handleTts(body, res) {
  if (!API_ENABLED) {
    return sendJson(res, 503, {
      error: 'Voz IA deshabilitada: esta sala usa audios pregrabados (AI_ENABLED=false).',
      aiEnabled: false,
    });
  }
  if (!API_KEY) {
    return sendJson(res, 500, { error: 'GEMINI_API_KEY not configured on server' });
  }

  const { text, sex = 'M', urgent = true, role = 'patient' } = body;
  if (!text) return sendJson(res, 400, { error: 'Missing text' });

  const voiceName =
    role === 'doctor'
      ? sex === 'F'
        ? 'Aoede'
        : 'Charon'
      : sex === 'F'
        ? 'Aoede'
        : 'Orus';
  const stylePrefix =
    role === 'doctor'
      ? `Say calmly, clearly, and empathetically as a ${sex === 'F' ? 'female' : 'male'} Latin American emergency physician in Spanish (Paraguay/Rioplatense neutral): `
      : urgent
        ? 'Say urgently, slightly breathless and realistic in natural Latin American Spanish (Paraguay/Rioplatense neutral): '
        : 'Say calmly and naturally in Latin American Spanish: ';

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const payload = {
    contents: [{ role: 'user', parts: [{ text: `${stylePrefix}${text}` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  };

  const apiResp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!apiResp.ok) {
    const errText = await apiResp.text();
    return sendJson(res, apiResp.status, { error: 'Gemini TTS error', detail: errText.slice(0, 260) });
  }

  const json = await apiResp.json();
  const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!b64) {
    return sendJson(res, 502, { error: 'No audio returned by Gemini TTS' });
  }

  const pcm = Buffer.from(b64, 'base64');
  const wav = pcmToWav(pcm, 24000, 1, 16);
  res.writeHead(200, {
    'Content-Type': 'audio/wav',
    'Content-Length': String(wav.length),
    'Cache-Control': 'no-store',
  });
  res.end(wav);
}

export function createApiServer() {
  return http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    const pathname = reqUrl.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        geminiConfigured: Boolean(API_KEY),
        persistenceReady: true,
        fsrsSyncReady: true,
        teacherAuthEnabled: true,
        usingDefaultTeacherPin: isUsingDefaultTeacherPin(),
        // Modo sala: la app se sirve desde este mismo proceso (sin Vite).
        frontendBuilt: fs.existsSync(DIST_DIR),
        aiEnabled: Boolean(API_KEY) && API_ENABLED,
        trace: traceSummary(),
      });
    }
    if (req.method === 'POST' && pathname === '/api/teacher/auth') {
      const body = await readJsonBody(req);
      if (!verifyTeacherPin(body?.pin)) {
        return sendJson(res, 401, { ok: false, error: 'PIN docente incorrecto.' });
      }
      const session = createTeacherSession();
      return sendJson(res, 200, { ok: true, ...session });
    }
    if (req.method === 'GET' && pathname === '/api/teacher/session') {
      const token = extractTeacherToken(req, reqUrl);
      if (!isValidTeacherToken(token)) {
        return sendJson(res, 401, { authenticated: false });
      }
      return sendJson(res, 200, { authenticated: true });
    }
    if (req.method === 'POST' && pathname === '/api/teacher/logout') {
      const token = extractTeacherToken(req, reqUrl);
      revokeTeacherToken(token);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'GET' && pathname === '/api/fsrs') {
      const cedula = normalizeCedula(reqUrl.searchParams.get('cedula') || '');
      if (!cedula) {
        return sendJson(res, 400, { error: 'Parámetro cedula requerido' });
      }
      const record = getStudentFsrsDeck(cedula);
      return sendJson(res, 200, record);
    }
    if (req.method === 'PUT' && pathname === '/api/fsrs') {
      const body = await readJsonBody(req);
      const cedula = normalizeCedula(body?.cedula || '');
      if (!cedula) {
        return sendJson(res, 400, { error: 'Campo cedula requerido' });
      }
      const saved = saveStudentFsrsDeck({
        cedula,
        studentName: body?.studentName || '',
        deck: body?.deck || {},
        mode: body?.mode === 'replace' ? 'replace' : 'merge',
      });
      return sendJson(res, 200, { ok: true, ...saved });
    }
    if (req.method === 'GET' && pathname === '/api/sessions') {
      const db = readDb();
      return sendJson(res, 200, { sessions: db.sessions });
    }
    if (req.method === 'POST' && pathname === '/api/sessions') {
      const report = stampRecord(await readJsonBody(req));
      if (!report || !report.actaCode) {
        return sendJson(res, 400, { error: 'Invalid session report' });
      }
      const db = readDb();
      const exists = db.sessions.some((s) => s.actaCode === report.actaCode);
      if (!exists) {
        db.sessions = [report, ...db.sessions].slice(0, 500);
        writeDb(db);
      }
      return sendJson(res, 201, { saved: true, total: db.sessions.length });
    }
    if (req.method === 'GET' && pathname === '/api/recognition') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const db = readDb();
      return sendJson(res, 200, { records: db.recognition });
    }
    if (req.method === 'POST' && pathname === '/api/recognition') {
      const body = await readJsonBody(req);
      if (
        !body ||
        typeof body.coveragePercent !== 'number' ||
        typeof body.criticalAsked !== 'number' ||
        typeof body.criticalTotal !== 'number'
      ) {
        return sendJson(res, 400, { error: 'Invalid recognition record' });
      }
      const db = readDb();
      const record = {
        id: `rec-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAtIso: new Date().toISOString(),
        studentName: String(body.studentName || 'Estudiante de Medicina UPMS').slice(0, 100),
        unitNumber: Number(body.unitNumber) || 0,
        unitTitle: String(body.unitTitle || '').slice(0, 160),
        patientName: String(body.patientName || '').slice(0, 100),
        criticalAsked: Number(body.criticalAsked),
        criticalTotal: Number(body.criticalTotal),
        coveragePercent: Number(body.coveragePercent),
        distractors: Number(body.distractors) || 0,
        missedLabels: Array.isArray(body.missedLabels)
          ? body.missedLabels.map((l) => String(l).slice(0, 160)).slice(0, 30)
          : [],
        score: Number(body.score) || 0,
        level: String(body.level || '').slice(0, 40),
        findingKeyTotal: Number(body.findingKeyTotal) || 0,
        findingKeyMarked: Number(body.findingKeyMarked) || 0,
        findingScore: Number(body.findingScore) || 0,
        findingFalsePositives: Array.isArray(body.findingFalsePositives)
          ? body.findingFalsePositives.map((l) => String(l).slice(0, 160)).slice(0, 20)
          : [],
        conductaScore: Number(body.conductaScore) || 0,
        conductaCorrect: Number(body.conductaCorrect) || 0,
        conductaTotal: Number(body.conductaTotal) || 0,
        conductaErrors: Array.isArray(body.conductaErrors)
          ? body.conductaErrors.map((l) => String(l).slice(0, 160)).slice(0, 20)
          : [],
        pupilsSymmetry: body.pupilsSymmetry ? String(body.pupilsSymmetry).slice(0, 20) : null,
        pupilsReflex: body.pupilsReflex ? String(body.pupilsReflex).slice(0, 20) : null,
        pupilsCorrect:
          typeof body.pupilsCorrect === 'boolean' ? body.pupilsCorrect : null,
      };
      db.recognition = [stampRecord(record, record.unitNumber), ...db.recognition].slice(0, 500);
      writeDb(db);
      return sendJson(res, 201, { saved: true, total: db.recognition.length, record });
    }
    if (req.method === 'GET' && pathname === '/api/analytics') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const db = readDb();
      return sendJson(res, 200, computeCohortAnalytics(db.sessions));
    }
    if (req.method === 'GET' && pathname === '/api/analytics/csv') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const db = readDb();
      const header = 'Acta,Fecha,Estudiante,Escenario,PuntajePct,NotaUPMS,Estado,DuracionSeg,Omisiones\n';
      const rows = db.sessions
        .map((s) => {
          const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const missed = (s.criticalActionsMissed || []).map((m) => m.label).join(' | ');
          return [
            esc(s.actaCode),
            esc(s.generatedAtIso),
            esc(s.studentName),
            esc(s.scenarioTitle),
            s.overallScore,
            s.upmsGrade?.numeric ?? '',
            esc(s.passed ? 'APROBADO' : 'REFUERZO'),
            s.durationSec,
            esc(missed),
          ].join(',');
        })
        .join('\n');
      const csv = '\uFEFF' + header + rows;
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="upms-simulacion-cohorte.csv"',
      });
      return res.end(csv);
    }
    // Exportación para análisis (vía investigación): CSV con BOM + diccionario
    if (req.method === 'GET' && pathname === '/api/export/recognition.csv') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const db = readDb();
      const csv = buildCsv(db.recognition, RECOGNITION_COLUMNS, 'recognition');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="upms-reconocimiento.csv"',
      });
      return res.end(csv);
    }
    if (req.method === 'GET' && pathname === '/api/export/sessions.csv') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const db = readDb();
      const csv = buildCsv(db.sessions, SESSION_COLUMNS, 'sessions');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="upms-actas.csv"',
      });
      return res.end(csv);
    }
    if (req.method === 'GET' && pathname === '/api/export/dictionary') {
      const dataset = reqUrl.searchParams.get('dataset') === 'sessions' ? 'sessions' : 'recognition';
      return sendJson(res, 200, dictionaryFor(dataset));
    }
    if (req.method === 'GET' && pathname === '/api/forum') {
      const db = readDb();
      return sendJson(res, 200, { posts: db.forumPosts });
    }
    if (req.method === 'POST' && pathname === '/api/forum') {
      const body = await readJsonBody(req);
      if (!body.title || !body.body) {
        return sendJson(res, 400, { error: 'Missing title or body' });
      }
      const db = readDb();
      const post = {
        id: `fp-${Date.now()}`,
        unitNumber: Number(body.unitNumber || 1),
        authorName: String(body.authorName || 'Estudiante UPMS').slice(0, 80),
        role: body.role === 'docente' ? 'docente' : 'estudiante',
        title: String(body.title).slice(0, 140),
        body: String(body.body).slice(0, 1000),
        createdAtIso: new Date().toISOString(),
        replies: [],
      };
      db.forumPosts = [post, ...db.forumPosts].slice(0, 200);
      writeDb(db);
      return sendJson(res, 201, { post });
    }
    if (req.method === 'POST' && pathname === '/api/forum/reply') {
      const body = await readJsonBody(req);
      if (!body.postId || !body.text) {
        return sendJson(res, 400, { error: 'Missing postId or text' });
      }
      const db = readDb();
      const target = db.forumPosts.find((p) => p.id === body.postId);
      if (!target) {
        return sendJson(res, 404, { error: 'Post not found' });
      }
      const reply = {
        id: `fr-${Date.now()}`,
        authorName: String(body.authorName || 'Estudiante UPMS').slice(0, 80),
        role: body.role === 'docente' ? 'docente' : 'estudiante',
        text: String(body.text).slice(0, 600),
        createdAtIso: new Date().toISOString(),
      };
      target.replies.push(reply);
      writeDb(db);
      return sendJson(res, 201, { reply });
    }
    if (req.method === 'GET' && pathname === '/api/live/snapshot') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      return sendJson(res, 200, getLiveSnapshot());
    }
    if (req.method === 'GET' && pathname === '/api/live/stream') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      });
      res.write(`data: ${JSON.stringify(getLiveSnapshot())}\n\n`);
      liveClients.add(res);
      req.on('close', () => {
        liveClients.delete(res);
      });
      return;
    }
    if (req.method === 'POST' && pathname === '/api/live/event') {
      const body = await readJsonBody(req);
      if (!body.attemptId) {
        return sendJson(res, 400, { error: 'Missing attemptId' });
      }
      const snapshot = recordLiveEvent(body);
      broadcastLiveSnapshot(snapshot);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'POST' && pathname === '/api/live/feedback') {
      if (!requireTeacherAuth(req, reqUrl, res)) return;
      const body = await readJsonBody(req);
      if (!body.attemptId) {
        return sendJson(res, 400, { error: 'Missing attemptId' });
      }
      const snapshot = addTeacherFeedback({
        attemptId: body.attemptId,
        note: body.note,
        grade: body.grade,
      });
      if (!snapshot) {
        return sendJson(res, 404, { error: 'Attempt not found' });
      }
      broadcastLiveSnapshot(snapshot);
      return sendJson(res, 200, { ok: true, snapshot });
    }
    if (req.method === 'POST' && pathname === '/api/patient/chat') {
      const body = await readJsonBody(req);
      return await handleChat(body, res);
    }
    if (req.method === 'POST' && pathname === '/api/patient/tts') {
      const body = await readJsonBody(req);
      return await handleTts(body, res);
    }
    // Modo sala: cualquier ruta que no sea /api sirve la aplicación compilada.
    if ((req.method === 'GET' || req.method === 'HEAD') && !pathname.startsWith('/api/')) {
      return serveFrontend(req, res, pathname);
    }
    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal server error' });
  }
  });
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const HOST = process.env.API_PROXY_HOST || '0.0.0.0';
  const server = createApiServer();
  server.listen(PORT, HOST, () => {
    console.log(
      `[UPMS Gemini Proxy] listening on http://${HOST}:${PORT} (key=${Boolean(API_KEY)}, teacherAuth=ON)`,
    );
  });
}
