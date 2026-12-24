/**
 * Trazabilidad de datos — vía producto + vía investigación.
 *
 * Sella cada registro con: identificador de estudio, versión del módulo,
 * versión del instrumento, versión de la aplicación y momento de recepción.
 * Sin esto, en dos años no se puede saber qué versión corría en cada sesión.
 */
import './env.mjs';
import fs from 'node:fs';
import path from 'node:path';

const pkgPath = path.resolve(process.cwd(), 'package.json');
let appVersion = '0.0.0';
try {
  appVersion = JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version || appVersion;
} catch {
  /* sin package.json: se usa el valor por defecto */
}

/** Identificador de la cohorte/estudio. Ej: estudio-2027-01 */
export const STUDY_ID = (process.env.STUDY_ID || 'sin-estudio').trim();

/** Versión del instrumento de evaluación (test, rúbrica, guion). */
export const INSTRUMENT_VERSION = (process.env.INSTRUMENT_VERSION || '1.0.0').trim();

export const APP_VERSION = appVersion;

/**
 * Versión de cada módulo clínico. Se puede sobrescribir por entorno:
 *   MODULE_VERSIONS="1:1.0.0,2:1.0.0,3:1.1.0"
 */
const DEFAULT_MODULE_VERSIONS = {
  1: '1.0.0',
  2: '1.0.0',
  3: '1.0.0',
};

function parseModuleVersions(raw) {
  if (!raw) return {};
  const out = {};
  for (const par of raw.split(',')) {
    const [unit, version] = par.split(':').map((s) => s && s.trim());
    if (unit && version) out[Number(unit)] = version;
  }
  return out;
}

const OVERRIDES = parseModuleVersions(process.env.MODULE_VERSIONS);

export function moduleVersionFor(unitNumber) {
  const unit = Number(unitNumber);
  return OVERRIDES[unit] || DEFAULT_MODULE_VERSIONS[unit] || 'sin-version';
}

/** Metadatos de trazabilidad comunes a todos los registros. */
export function traceMeta(unitNumber) {
  return {
    studyId: STUDY_ID,
    moduleVersion: unitNumber === undefined ? undefined : moduleVersionFor(unitNumber),
    instrumentVersion: INSTRUMENT_VERSION,
    appVersion: APP_VERSION,
    receivedAtIso: new Date().toISOString(),
  };
}

/** Aplica los metadatos a un registro sin pisar campos propios del cliente. */
export function stampRecord(record, unitNumber) {
  return { ...record, ...traceMeta(unitNumber) };
}

/** Resumen legible del estado de trazabilidad (para /api/health y diagnóstico). */
export function traceSummary() {
  return {
    studyId: STUDY_ID,
    instrumentVersion: INSTRUMENT_VERSION,
    appVersion: APP_VERSION,
    moduleVersions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((u) => ({
      unitNumber: u,
      version: moduleVersionFor(u),
    })),
  };
}
