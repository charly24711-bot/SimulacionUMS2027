#!/usr/bin/env node
/**
 * Automated Quality Gate for UPMS Simulación Clínica 2027 chapters (U1–U6).
 *
 * Usage:
 *   node scripts/auditar_capitulos.mjs        # Audit all chapters (1..6)
 *   node scripts/auditar_capitulos.mjs 4      # Audit only Chapter 4 (strict exit code)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SCENES_PATH = path.join(ROOT, 'src', 'data', 'scenes', 'patientScenes.ts');
const VIDEO_STAGE_PATH = path.join(ROOT, 'src', 'presentation', 'components', 'PatientVideoStage.tsx');
const GUIDE_MODAL_PATH = path.join(ROOT, 'src', 'presentation', 'components', 'ModuleInteractionGuideModal.tsx');

const scenesSource = fs.readFileSync(SCENES_PATH, 'utf8');
const videoStageSource = fs.readFileSync(VIDEO_STAGE_PATH, 'utf8');
const guideModalSource = fs.readFileSync(GUIDE_MODAL_PATH, 'utf8');

function extractUnitBlock(unitNumber) {
  const startMarker = `\n  ${unitNumber}: {`;
  const startIdx = scenesSource.indexOf(startMarker);
  if (startIdx === -1) return null;
  const nextMarker = `\n  ${unitNumber + 1}: {`;
  const nextIdx = scenesSource.indexOf(nextMarker, startIdx + 1);
  return nextIdx === -1 ? scenesSource.slice(startIdx) : scenesSource.slice(startIdx, nextIdx);
}

function checkAssetOnDisk(assetUrl) {
  const rel = assetUrl.replace(/^\//, '');
  const full = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(full)) return { ok: false, reason: 'missing' };
  const stat = fs.statSync(full);
  if (stat.size < 1000) return { ok: false, reason: `too_small (${stat.size}B)` };
  if (assetUrl.endsWith('.mp3')) {
    const hdr = fs.readFileSync(full).subarray(0, 4).toString('hex');
    if (!hdr.startsWith('fff3') && !hdr.startsWith('fff2') && !hdr.startsWith('494433')) {
      return { ok: false, reason: `invalid_mp3_header (${hdr})` };
    }
  }
  return { ok: true, size: stat.size };
}

function auditGlobalUiRules() {
  const issues = [];
  if (videoStageSource.includes('top-3 left-3 right-3')) {
    issues.push('PatientVideoStage.tsx todavía renderiza badges superiores (top-3) que tapan el video.');
  }
  if (/setInterval\s*\([\s\S]*?8500/.test(guideModalSource)) {
    issues.push('ModuleInteractionGuideModal.tsx usa setInterval(8500) que corta el relato del Doctor Guía.');
  }
  if (!guideModalSource.includes('audio.onended')) {
    issues.push('ModuleInteractionGuideModal.tsx no espera audio.onended antes de avanzar de paso.');
  }
  return issues;
}

function auditChapter(unitNumber) {
  const block = extractUnitBlock(unitNumber);
  if (!block) {
    return { unitNumber, exists: false, checks: [], passed: false };
  }

  const nameMatch = block.match(/patientName:\s*'([^']+)'/);
  const patientName = nameMatch ? nameMatch[1] : `Unidad ${unitNumber}`;
  const urls = [...block.matchAll(/['"](\/assets\/[^'"]+)['"]/g)].map((m) => m[1]);
  const missingAssets = [];
  for (const u of urls) {
    const res = checkAssetOnDisk(u);
    if (!res.ok) missingAssets.push(`${u} (${res.reason})`);
  }

  const hasPoster = /posterUrl:\s*'\/assets\/images\//.test(block);
  const hasIdle = /idleVideoUrl:\s*'\/assets\/videos\//.test(block);
  const responseVideos = (block.match(/responseVideoUrl:\s*'\/assets\/videos\//g) || []).length;
  const responseHasAudio = (block.match(/responseVideoHasAudio:\s*true/g) || []).length;
  const docMale = (block.match(/doctorAudioUrlMale:\s*'\/assets\/audio\/u\d{2}_doc_m_(?:q|s|d)\d\.mp3'/g) || []).length;
  const docFemale = (block.match(/doctorAudioUrlFemale:\s*'\/assets\/audio\/u\d{2}_doc_f_(?:q|s|d)\d\.mp3'/g) || []).length;

  const maneuvers = {
    glasgowOcular: /glasgowOcularVideoUrl:\s*'\/assets\/videos\//.test(block),
    glasgowVerbal: /glasgowVerbalVideoUrl:\s*'\/assets\/videos\//.test(block),
    glasgowMotor: /glasgowMotorVideoUrl:\s*'\/assets\/videos\//.test(block),
    exam: /examVideoUrl:\s*'\/assets\/videos\//.test(block),
    study: /studyVideoUrl:\s*'\/assets\/videos\//.test(block),
  };
  const maneuverCount = Object.values(maneuvers).filter(Boolean).length;
  const missingManeuvers = Object.entries(maneuvers)
    .filter(([, ok]) => !ok)
    .map(([k]) => k);

  const hasActionOk = /actionVideoUrl:\s*'\/assets\/videos\/u\d{2}_accion_ok\.mp4'/.test(block);
  const hasActionErr = /actionVideoUrl:\s*'\/assets\/videos\/u\d{2}_accion_error\.mp4'/.test(block);
  const hasActionDocAudio =
    /doctorAudioUrlMale:\s*'\/assets\/audio\/u\d{2}_doc_m_accion_ok\.mp3'/.test(block) &&
    /doctorAudioUrlFemale:\s*'\/assets\/audio\/u\d{2}_doc_f_accion_ok\.mp3'/.test(block);
  const hasVitalsAfter = /vitalsAfter:\s*\{/.test(block);

  const hasStudies = /diagnosticStudies:\s*\[/.test(block);
  const hasDiff = /differentialOptions:\s*\[/.test(block);
  const hasFindings = /findings:\s*\[/.test(block);
  const hasConductas = /conductas:\s*\[/.test(block);

  const checks = [
    {
      name: 'Poster + Idle silencioso',
      ok: hasPoster && hasIdle,
      detail: `poster=${hasPoster ? 'OK' : 'FALTA'}, idle=${hasIdle ? 'OK' : 'FALTA'}`,
    },
    {
      name: '10 videos de diálogo (Flow con audio)',
      ok: responseVideos === 10 && responseHasAudio === 10,
      detail: `${responseVideos}/10 videos, ${responseHasAudio}/10 con responseVideoHasAudio`,
    },
    {
      name: '20 voces de estudio de doctores (M y F, sin voz robótica)',
      ok: docMale === 10 && docFemale === 10,
      detail: `M=${docMale}/10, F=${docFemale}/10`,
    },
    {
      name: '5 videos de maniobras (Glasgow O/V/M + Físico + Estudios)',
      ok: maneuverCount === 5,
      detail: maneuverCount === 5 ? '5/5 OK' : `${maneuverCount}/5 (faltan: ${missingManeuvers.join(', ')})`,
    },
    {
      name: 'Opción A Conducta (accion_ok + accion_error + voz doc + monitor)',
      ok: hasActionOk && hasActionErr && hasActionDocAudio && hasVitalsAfter,
      detail: `ok=${hasActionOk ? 'OK' : 'NO'}, error=${hasActionErr ? 'OK' : 'NO'}, docAudio=${hasActionDocAudio ? 'OK' : 'NO'}, vitals=${hasVitalsAfter ? 'OK' : 'NO'}`,
    },
    {
      name: 'Estructura clínica (Estudios, Dx, Hallazgos, Conductas)',
      ok: hasStudies && hasDiff && hasFindings && hasConductas,
      detail: `estudios=${hasStudies ? 'OK' : 'NO'}, dx=${hasDiff ? 'OK' : 'NO'}, hallazgos=${hasFindings ? 'OK' : 'NO'}, conductas=${hasConductas ? 'OK' : 'NO'}`,
    },
    {
      name: 'Integridad en disco de todos los /assets/ referenciados',
      ok: missingAssets.length === 0,
      detail:
        missingAssets.length === 0
          ? `${urls.length}/${urls.length} archivos válidos`
          : `FALTAN ${missingAssets.length}: ${missingAssets.join(', ')}`,
    },
  ];

  const passed = checks.every((c) => c.ok);
  return { unitNumber, patientName, exists: true, checks, passed };
}

const argUnit = process.argv[2] ? Number(process.argv[2]) : null;
const unitsToAudit = argUnit ? [argUnit] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const globalIssues = auditGlobalUiRules();
console.log('\n══════════════════════════════════════════════════════════════');
console.log('  AUDITORÍA DE CALIDAD DE CAPÍTULOS — UPMS SIMULACIÓN 2027');
console.log('══════════════════════════════════════════════════════════════');
console.log('\n[REGLAS GLOBALES DE UI Y GUÍA]');
if (globalIssues.length === 0) {
  console.log('  ✅ Video libre de badges superiores (22" 9:16 y escritorio)');
  console.log('  ✅ Guía animada espera fin de audio (sin corte por temporizador)');
} else {
  for (const issue of globalIssues) console.log(`  ❌ ${issue}`);
}

let allPassed = globalIssues.length === 0;
for (const u of unitsToAudit) {
  const res = auditChapter(u);
  const unitLabel = String(u).padStart(2, '0');
  if (!res.exists) {
    console.log(`\n[UNIDAD ${unitLabel}] ❌ No existe en patientScenes.ts`);
    allPassed = false;
    continue;
  }
  const icon = res.passed ? '✅ COMPLETO' : '⚠️ PENDIENTES';
  console.log(`\n[UNIDAD ${unitLabel} · ${res.patientName}] ${icon}`);
  for (const c of res.checks) {
    console.log(`  ${c.ok ? '✅' : '❌'} ${c.name}: ${c.detail}`);
  }
  if (!res.passed) allPassed = false;
}

console.log('\n══════════════════════════════════════════════════════════════\n');
if (argUnit && !allPassed) {
  process.exit(1);
}
