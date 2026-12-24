/**
 * Exportación de datos para análisis (vía investigación).
 * Genera CSV con BOM (para Excel) y un diccionario de datos en JSON.
 */

function cell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (/[",\n\r;]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

function joinList(value) {
  if (!Array.isArray(value)) return value ?? '';
  return value.map((v) => (typeof v === 'string' ? v : v?.label ?? JSON.stringify(v))).join(' | ');
}

export const RECOGNITION_COLUMNS = [
  { key: 'studyId', label: 'estudio', description: 'Identificador de la cohorte/estudio' },
  { key: 'receivedAtIso', label: 'recibido_en', description: 'Momento en que el servidor recibió el registro' },
  { key: 'createdAtIso', label: 'generado_en', description: 'Momento en que la estación generó el informe' },
  { key: 'id', label: 'id_registro', description: 'Identificador interno del registro' },
  { key: 'studentName', label: 'estudiante', description: 'Nombre o código del estudiante' },
  { key: 'unitNumber', label: 'unidad', description: 'Número de unidad MED303' },
  { key: 'unitTitle', label: 'unidad_titulo', description: 'Título de la unidad' },
  { key: 'patientName', label: 'paciente', description: 'Paciente virtual del caso' },
  { key: 'moduleVersion', label: 'version_modulo', description: 'Versión del módulo clínico usada' },
  { key: 'instrumentVersion', label: 'version_instrumento', description: 'Versión del instrumento de evaluación' },
  { key: 'appVersion', label: 'version_app', description: 'Versión de la aplicación' },
  { key: 'criticalAsked', label: 'preguntas_criticas', description: 'Preguntas críticas formuladas' },
  { key: 'criticalTotal', label: 'preguntas_criticas_total', description: 'Total de preguntas críticas del caso' },
  { key: 'coveragePercent', label: 'cobertura_pct', description: 'Cobertura de anamnesis (0-100)' },
  { key: 'distractors', label: 'distractores', description: 'Preguntas irrelevantes formuladas' },
  { key: 'missedLabels', label: 'brechas', description: 'Preguntas críticas no formuladas (separadas por |)' },
  { key: 'score', label: 'puntaje_anamnesis', description: 'Puntaje de anamnesis (0-100)' },
  { key: 'level', label: 'nivel_anamnesis', description: 'Nivel cualitativo de la anamnesis' },
  { key: 'findingKeyTotal', label: 'hallazgos_clave_total', description: 'Hallazgos clave del caso' },
  { key: 'findingKeyMarked', label: 'hallazgos_clave_marcados', description: 'Hallazgos clave reconocidos' },
  { key: 'findingScore', label: 'puntaje_hallazgos', description: 'Puntaje de reconocimiento (0-100)' },
  { key: 'findingFalsePositives', label: 'falsos_positivos', description: 'Hallazgos marcados sin respaldo (separados por |)' },
  { key: 'conductaCorrect', label: 'conducta_correctas', description: 'Acciones de conducta correctas elegidas' },
  { key: 'conductaTotal', label: 'conducta_total', description: 'Acciones de conducta correctas del caso' },
  { key: 'conductaScore', label: 'puntaje_conducta', description: 'Puntaje de conducta (0-100)' },
  { key: 'conductaErrors', label: 'conducta_errores', description: 'Acciones omitidas o riesgosas (separadas por |)' },
  { key: 'pupilsSymmetry', label: 'pupilas_simetria', description: 'Simétricas / asimétricas según el alumno' },
  { key: 'pupilsReflex', label: 'pupilas_reflejo', description: 'Reactivas / arreactivas según el alumno' },
  { key: 'pupilsCorrect', label: 'pupilas_correcto', description: 'La observación pupilar coincide con el caso' },
];

export const SESSION_COLUMNS = [
  { key: 'studyId', label: 'estudio', description: 'Identificador de la cohorte/estudio' },
  { key: 'receivedAtIso', label: 'recibido_en', description: 'Momento en que el servidor recibió el acta' },
  { key: 'actaCode', label: 'acta', description: 'Código del acta INACSL/PEARLS' },
  { key: 'generatedAtIso', label: 'generado_en', description: 'Fecha de generación del acta' },
  { key: 'studentName', label: 'estudiante', description: 'Nombre o código del estudiante' },
  { key: 'scenarioTitle', label: 'escenario', description: 'Escenario simulado' },
  { key: 'courseCode', label: 'catedra', description: 'Código de cátedra' },
  { key: 'unitRef', label: 'unidades', description: 'Unidades vinculadas' },
  { key: 'durationSec', label: 'duracion_seg', description: 'Duración de la práctica en segundos' },
  { key: 'status', label: 'estado', description: 'Estado final del paciente' },
  { key: 'overallScore', label: 'puntaje', description: 'Puntaje global (0-100)' },
  { key: 'passed', label: 'aprobado', description: 'Aprobado según umbral 60%' },
  { key: 'upmsGrade', label: 'nota_upms', description: 'Nota UPMS 1-5' },
  { key: 'criticalAchieved', label: 'acciones_logradas', description: 'Acciones críticas logradas (separadas por |)' },
  { key: 'criticalMissed', label: 'acciones_omitidas', description: 'Acciones críticas omitidas (separadas por |)' },
  { key: 'recommendedFlashcards', label: 'flashcards', description: 'Tarjetas FSRS recomendadas' },
  { key: 'appVersion', label: 'version_app', description: 'Versión de la aplicación' },
];

const GETTERS = {
  recognition: {
    missedLabels: (r) => joinList(r.missedLabels),
    findingFalsePositives: (r) => joinList(r.findingFalsePositives),
    conductaErrors: (r) => joinList(r.conductaErrors),
  },
  sessions: {
    upmsGrade: (r) => r.upmsGrade?.numeric ?? '',
    criticalAchieved: (r) => joinList(r.criticalActionsAchieved),
    criticalMissed: (r) => joinList(r.criticalActionsMissed),
    recommendedFlashcards: (r) => joinList(r.recommendedFlashcardIds),
  },
};

export function buildCsv(rows, columns, dataset) {
  const getters = GETTERS[dataset] || {};
  const header = columns.map((c) => c.label).join(',');
  const body = rows.map((row) =>
    columns
      .map((c) => {
        const getter = getters[c.key];
        const value = getter ? getter(row) : row[c.key];
        return cell(value);
      })
      .join(','),
  );
  return '\uFEFF' + [header, ...body].join('\n') + '\n';
}

export function dictionaryFor(dataset) {
  const columns = dataset === 'sessions' ? SESSION_COLUMNS : RECOGNITION_COLUMNS;
  return {
    dataset,
    columns: columns.map((c) => ({
      columna: c.label,
      tipo: c.label.includes('_pct') || c.label.startsWith('puntaje') ? 'numérico' : 'texto',
      descripcion: c.description,
    })),
  };
}
