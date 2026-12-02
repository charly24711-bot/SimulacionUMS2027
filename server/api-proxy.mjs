import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Load .env.local without extra dependencies (.env.local takes precedence over stale shell env)
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      process.env[key] = val;
    }
  }
}

const PORT = Number(process.env.API_PROXY_PORT || 5174);
const API_KEY = process.env.GEMINI_API_KEY;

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

async function handleChat(body, res) {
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
  if (!API_KEY) {
    return sendJson(res, 500, { error: 'GEMINI_API_KEY not configured on server' });
  }

  const { text, sex = 'M', urgent = true } = body;
  if (!text) return sendJson(res, 400, { error: 'Missing text' });

  const voiceName = sex === 'F' ? 'Aoede' : 'Orus';
  const stylePrefix = urgent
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

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/api/health') {
      return sendJson(res, 200, { ok: true, geminiConfigured: Boolean(API_KEY) });
    }
    if (req.method === 'POST' && req.url === '/api/patient/chat') {
      const body = await readJsonBody(req);
      return await handleChat(body, res);
    }
    if (req.method === 'POST' && req.url === '/api/patient/tts') {
      const body = await readJsonBody(req);
      return await handleTts(body, res);
    }
    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[UPMS Gemini Proxy] listening on http://127.0.0.1:${PORT} (key=${Boolean(API_KEY)})`);
});
